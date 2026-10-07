import { google } from "googleapis";

// O refresh_token do lojista é obtido UMA VEZ (script de setup,
// no Passo 10) e fica salvo como variável de ambiente
// GOOGLE_REFRESH_TOKEN. A partir daí, geramos um access_token
// novo a cada chamada. Nada é salvo em banco de dados — o
// Google Calendar é a fonte de verdade dos agendamentos.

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

export async function getBusySlots(timeMin: string, timeMax: string) {
  const calendar = getCalendarClient();
  const response = await calendar.freebusy.query({
    requestBody: {
      timeMin,
      timeMax,
      timeZone: "America/Sao_Paulo",
      items: [{ id: "primary" }],
    },
  });
  return response.data.calendars?.primary?.busy ?? [];
}

export async function createCalendarEvent(params: {
  summary: string;
  description: string;
  startISO: string;
  endISO: string;
}) {
  const calendar = getCalendarClient();
  const event = await calendar.events.insert({
    calendarId: "primary",
    requestBody: {
      summary: params.summary,
      description: params.description,
      start: { dateTime: params.startISO, timeZone: "America/Sao_Paulo" },
      end: { dateTime: params.endISO, timeZone: "America/Sao_Paulo" },
    },
  });
  return event.data.id;
}