import { establishment } from "@/config/establishment";

export type Hours = { start: string; end: string };

// "09:30" -> 570 (minutos desde 00:00)
export function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

// Define o expediente de uma data:
// 1. Se o lojista criou um evento "Aberto" no Google Calendar, ele manda.
// 2. Senão, vale o padrão da semana definido em config/establishment.ts.
// Retorna null quando o estabelecimento está fechado nessa data.
export function resolveHours(dateISO: string, override: Hours | null): Hours | null {
  if (override) return override;

  const weekday = new Date(`${dateISO}T12:00:00-03:00`).getDay() as
    | 0 | 1 | 2 | 3 | 4 | 5 | 6;

  return establishment.openingHours[weekday] ?? null;
}