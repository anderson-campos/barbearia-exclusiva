import { NextRequest, NextResponse } from "next/server";
import { establishment } from "@/config/establishment";
import { createCalendarEvent, getDayData, DayData } from "@/lib/googleCalendar";
import { resolveHours, toMinutes } from "@/lib/schedule";
import { BookingPayload } from "@/lib/types";

export async function POST(req: NextRequest) {
  let payload: BookingPayload;

  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  const { serviceId, staffId, date, time, customerName, customerPhone } = payload;

  if (!serviceId || !staffId || !date || !time || !customerName || !customerPhone) {
    return NextResponse.json(
      { error: "Todos os campos são obrigatórios." },
      { status: 400 }
    );
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
    return NextResponse.json({ error: "Data ou horário inválido." }, { status: 400 });
  }

  // Telefone: DDD + número (10 ou 11 dígitos)
  const phoneDigits = customerPhone.replace(/\D/g, "");
  if (phoneDigits.length < 10 || phoneDigits.length > 11) {
    return NextResponse.json(
      { error: "Telefone inválido. Informe o DDD + número." },
      { status: 400 }
    );
  }

  const service = establishment.services.find((s) => s.id === serviceId);
  const staff = establishment.staff.find((s) => s.id === staffId);

  if (!service || !staff) {
    return NextResponse.json(
      { error: "Serviço ou profissional inválido." },
      { status: 400 }
    );
  }

  const startISO = new Date(`${date}T${time}:00-03:00`).toISOString();
  const endISO = new Date(
    new Date(startISO).getTime() + service.durationMinutes * 60000
  ).toISOString();

  // Lê o dia inteiro no Google Calendar (agenda ocupada + evento "Aberto")
  let dayData: DayData;
  try {
    dayData = await getDayData(
      staffId,
      `${date}T00:00:00-03:00`,
      `${date}T23:59:59-03:00`
    );
  } catch (err) {
    console.error("Erro ao consultar Google Calendar:", err);
    return NextResponse.json(
      { error: "Não foi possível confirmar a disponibilidade agora. Tente novamente." },
      { status: 502 }
    );
  }

  // O horário escolhido precisa estar dentro do expediente daquela data
  const hours = resolveHours(date, dayData.openOverride);
  const startMinutes = toMinutes(time);

  if (
    !hours ||
    startMinutes < toMinutes(hours.start) ||
    startMinutes >= toMinutes(hours.end)
  ) {
    return NextResponse.json(
      { error: "Esse horário está fora do expediente." },
      { status: 400 }
    );
  }

  // Checagem de última hora: o horário ainda está livre?
  const stillFree = dayData.busy.every(
    (b) => new Date(endISO) <= new Date(b.start) || new Date(startISO) >= new Date(b.end)
  );

  if (!stillFree) {
    return NextResponse.json(
      { error: "Esse horário acabou de ser reservado por outra pessoa. Escolha outro." },
      { status: 409 }
    );
  }

  try {
    const eventId = await createCalendarEvent({
      summary: `${service.name} - ${customerName}`,
      description:
        `Cliente: ${customerName}\n` +
        `Telefone: ${customerPhone}\n` +
        `Serviço: ${service.name} (R$ ${(service.priceCents / 100).toFixed(2)})\n` +
        `Profissional: ${staff.name}`,
      startISO,
      endISO,
      staffId,
    });

    return NextResponse.json({
      success: true,
      eventId,
      summary: {
        service: service.name,
        staff: staff.name,
        date,
        time,
        price: service.priceCents / 100,
      },
    });
  } catch (err) {
    console.error("Erro ao criar evento no Google Calendar:", err);
    return NextResponse.json(
      { error: "Não foi possível confirmar o agendamento. Tente novamente em instantes." },
      { status: 502 }
    );
  }
}