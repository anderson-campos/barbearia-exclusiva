import { NextRequest, NextResponse } from "next/server";
import { establishment } from "@/config/establishment";
import { getDayData, DayData } from "@/lib/googleCalendar";
import { resolveHours, toMinutes } from "@/lib/schedule";
import { TimeSlot } from "@/lib/types";

// GET /api/availability?date=2026-10-30&staffId=lucas
export async function GET(req: NextRequest) {
  const dateParam = req.nextUrl.searchParams.get("date");
  const staffId = req.nextUrl.searchParams.get("staffId");

  if (!dateParam) {
    return NextResponse.json(
      { error: "Parâmetro 'date' é obrigatório (formato YYYY-MM-DD)." },
      { status: 400 }
    );
  }

  if (!staffId) {
    return NextResponse.json(
      { error: "Parâmetro 'staffId' é obrigatório." },
      { status: 400 }
    );
  }

  const dayStart = `${dateParam}T00:00:00-03:00`;
  const dayEnd = `${dateParam}T23:59:59-03:00`;

  // Consulta o Google Calendar primeiro, porque o lojista pode ter criado
  // um evento "Aberto" que muda o expediente daquela data.
  let dayData: DayData;
  try {
    dayData = await getDayData(staffId, dayStart, dayEnd);
  } catch (err) {
    console.error("Erro ao consultar Google Calendar:", err);
    return NextResponse.json(
      { error: "Não foi possível consultar a disponibilidade agora. Tente novamente." },
      { status: 502 }
    );
  }

  // Expediente do dia: evento "Aberto" (se existir) ou padrão do config
  const hours = resolveHours(dateParam, dayData.openOverride);

  if (!hours) {
    return NextResponse.json({ slots: [] as TimeSlot[] });
  }

  const allSlots = generateSlots(
    hours.start,
    hours.end,
    establishment.slotDurationMinutes
  );

  const slots: TimeSlot[] = allSlots.map((time) => {
    const slotStart = new Date(`${dateParam}T${time}:00-03:00`);
    const slotEnd = new Date(
      slotStart.getTime() + establishment.slotDurationMinutes * 60000
    );

    const overlapsBusy = dayData.busy.some((b) => {
      const busyStart = new Date(b.start);
      const busyEnd = new Date(b.end);
      return slotStart < busyEnd && slotEnd > busyStart;
    });

    const isPast = slotStart.getTime() < Date.now();

    return { time, available: !overlapsBusy && !isPast };
  });

  return NextResponse.json({ slots });
}

function generateSlots(start: string, end: string, stepMinutes: number): string[] {
  const slots: string[] = [];
  let cursor = toMinutes(start);
  const endMinutes = toMinutes(end);

  while (cursor < endMinutes) {
    const h = Math.floor(cursor / 60).toString().padStart(2, "0");
    const m = (cursor % 60).toString().padStart(2, "0");
    slots.push(`${h}:${m}`);
    cursor += stepMinutes;
  }

  return slots;
}