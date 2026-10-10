import { google } from "googleapis";
import { establishment } from "@/config/establishment";
import type { Hours } from "@/lib/schedule";

function getOAuthClient() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );

  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });

  return oauth2Client;
}

function getCalendarClient() {
  return google.calendar({ version: "v3", auth: getOAuthClient() });
}

export function getGoogleAuthUrl() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: ["https://www.googleapis.com/auth/calendar"],
  });
}

export async function exchangeCodeForTokens(code: string) {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

export type DayData = {
  // Intervalos ocupados (para este profissional + bloqueios gerais)
  busy: { start: string; end: string }[];
  // Expediente especial definido pelo lojista via evento "Aberto" (ou null)
  openOverride: Hours | null;
};

// Eventos cujo título começa com "Aberto" não bloqueiam nada:
// eles DEFINEM o expediente daquela data.
const OPEN_KEYWORD = /^\s*aberto\b/i;

// ISO -> "HH:MM" no horário de Brasília
function toSaoPauloHHMM(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    timeZone: "America/Sao_Paulo",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

// Lê o Google Calendar UMA vez e devolve tudo que importa sobre o período:
// - busy: horários ocupados
//   1. eventos criados pelo site para ESTE profissional (staffId)
//   2. eventos com horário SEM staffId (bloqueio manual, vale para todos)
//   3. eventos de DIA INTEIRO (bloqueiam o dia todo, para todos)
// - openOverride: expediente especial ("Aberto") definido pelo lojista
export async function getDayData(
  staffId: string,
  timeMin: string,
  timeMax: string
): Promise<DayData> {
  const calendar = getCalendarClient();

  const response = await calendar.events.list({
    calendarId: "primary",
    timeMin,
    timeMax,
    singleEvents: true,
  });

  const events = response.data.items ?? [];
  const busy: { start: string; end: string }[] = [];
  let openStart: string | null = null;
  let openEnd: string | null = null;

  for (const e of events) {
    // Evento "Aberto": define expediente, não bloqueia
    if (OPEN_KEYWORD.test(e.summary ?? "")) {
      let start: string;
      let end: string;

      if (e.start?.dateTime && e.end?.dateTime) {
        // Com horário: o próprio horário do evento é o expediente
        start = toSaoPauloHHMM(e.start.dateTime);
        end = toSaoPauloHHMM(e.end.dateTime);
      } else if (e.start?.date) {
        // Dia inteiro: usa o horário padrão de exceção do config
        start = establishment.specialOpenHours.start;
        end = establishment.specialOpenHours.end;
      } else {
        continue;
      }

      if (!openStart || start < openStart) openStart = start;
      if (!openEnd || end > openEnd) openEnd = end;
      continue;
    }

    const eventStaffId = e.extendedProperties?.private?.staffId;

    // Evento com horário específico
    if (e.start?.dateTime && e.end?.dateTime) {
      const blocksEveryone = !eventStaffId;
      const blocksThisStaff = eventStaffId === staffId;

      if (blocksEveryone || blocksThisStaff) {
        busy.push({ start: e.start.dateTime, end: e.end.dateTime });
      }
      continue;
    }

    // Evento de dia inteiro: bloqueia o dia todo para todos
    if (e.start?.date && e.end?.date) {
      busy.push({
        start: new Date(`${e.start.date}T00:00:00-03:00`).toISOString(),
        end: new Date(`${e.end.date}T00:00:00-03:00`).toISOString(),
      });
    }
  }

  return {
    busy,
    openOverride: openStart && openEnd ? { start: openStart, end: openEnd } : null,
  };
}

// Cria o evento marcado com o profissional escolhido (staffId)
export async function createCalendarEvent(params: {
  summary: string;
  description: string;
  startISO: string;
  endISO: string;
  staffId: string;
}) {
  const calendar = getCalendarClient();
  const event = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: params.summary,
      description: params.description,
      start: { dateTime: params.startISO, timeZone: "America/Sao_Paulo" },
      end: { dateTime: params.endISO, timeZone: "America/Sao_Paulo" },
      extendedProperties: {
        private: {
          staffId: params.staffId,
        },
      },
    },
  });
  return event.data.id;
}