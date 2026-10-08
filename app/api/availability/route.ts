import { NextRequest, NextResponse } from "next/server";
import { establishment } from "@/config/establishment";
import { getBusySlotsForStaff } from "@/lib/googleCalendar";
import { TimeSlot } from "@/lib/types";

// GET /api/availability?date=2026-09-30&staffId=lucas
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

  const date = new Date(`${dateParam}T00:00:00-03:00`);
  const weekday = date.getDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;
  const hours = establishment.openingHours[weekday];

  if (!hours) {
    return NextResponse.json({ slots: [] as TimeSlot[] });
  }

  const allSlots = generateSlots(
    hours.start,
    hours.end,
    establishment.slotDurationMinutes
  );

  const dayStart = `${dateParam}T00:00:00-03:00`;
  const dayEnd = `${dateParam}T23:59:59-03:00`;

  let busy: { start?: string | null; end?: string | null }[] = [];
  try {
    busy = await getBusySlotsForStaff(staffId, dayStart, dayEnd);
  } catch (err) {
    console.error("Erro ao consultar Google Calendar:", err);
    return NextResponse.json(
      { error: "Não foi possível consultar a disponibilidade agora. Tente novamente." },
      { status: 502 }
    );
  }

  const slots: TimeSlot[] = allSlots.map((time) => {
    const slotStart = new Date(`${dateParam}T${time}:00-03:00`);
    const slotEnd = new Date(
      slotStart.getTime() + establishment.slotDurationMinutes * 60000
    );

    const overlapsBusy = busy.some((b) => {
      if (!b.start || !b.end) return false;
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
  const [startH, startM] = start.split(":").map(Number);
  const [endH, endM] = end.split(":").map(Number);

  let cursor = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  while (cursor < endMinutes) {
    const h = Math.floor(cursor / 60).toString().padStart(2, "0");
    const m = (cursor % 60).toString().padStart(2, "0");
    slots.push(`${h}:${m}`);
    cursor += stepMinutes;
  }

  return slots;
}