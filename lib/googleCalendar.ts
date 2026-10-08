import { google } from "googleapis";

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

// Retorna os horários JÁ OCUPADOS, filtrando apenas os eventos
// marcados com esse profissional específico (via extended property).
// Isso permite que dois profissionais diferentes atendam no mesmo
// horário sem conflito.
export async function getBusySlotsForStaff(
  staffId: string,
  timeMin: string,
  timeMax: string
) {
  const calendar = getCalendarClient();

  const response = await calendar.events.list({
    calendarId: "primary",
    timeMin,
    timeMax,
    singleEvents: true,
    privateExtendedProperty: [`staffId=${staffId}`],
  });

  const events = response.data.items ?? [];

  return events
    .filter((e) => e.start?.dateTime && e.end?.dateTime)
    .map((e) => ({
      start: e.start!.dateTime as string,
      end: e.end!.dateTime as string,
    }));
}

// Cria o evento no Google Calendar, marcado com o profissional
// escolhido (extended property "staffId"), usado depois para
// filtrar a disponibilidade por profissional.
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