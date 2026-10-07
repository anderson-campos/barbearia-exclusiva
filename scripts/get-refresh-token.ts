/**
 * SCRIPT DE SETUP — rodar UMA ÚNICA VEZ.
 * Autoriza o acesso ao Google Calendar e imprime no terminal
 * o GOOGLE_REFRESH_TOKEN que você deve colar no .env.local
 *
 * Como rodar:
 *   npx tsx scripts/get-refresh-token.ts
 */
import { config } from "dotenv";
config({ path: ".env.local" });
import http from "http";
import { google } from "googleapis";

const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI || "http://localhost:3000/oauth/callback";
const PORT = Number(new URL(REDIRECT_URI).port || 3000);

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  REDIRECT_URI
);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: "offline",
  prompt: "consent",
  scope: ["https://www.googleapis.com/auth/calendar"],
});

console.log("\n==============================================");
console.log("Abra esta URL no navegador (faça login com a conta");
console.log("Google/Gmail do calendário do estabelecimento):\n");
console.log(authUrl);
console.log("==============================================\n");
console.log(`Aguardando autorização em ${REDIRECT_URI} ...`);

const server = http.createServer(async (req, res) => {
  if (!req.url?.startsWith("/oauth/callback")) {
    res.end("Aguardando...");
    return;
  }

  const url = new URL(req.url, REDIRECT_URI);
  const code = url.searchParams.get("code");

  if (!code) {
    res.end("Código de autorização não encontrado. Tente de novo.");
    return;
  }

  try {
    const { tokens } = await oauth2Client.getToken(code);

    res.end("Autorização concluída! Você já pode fechar esta aba e voltar ao terminal.");

    console.log("\n✅ Autorização concluída!\n");
    if (tokens.refresh_token) {
      console.log("Copie a linha abaixo para o seu arquivo .env.local:\n");
      console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}\n`);
    } else {
      console.log(
        "⚠️  O Google não devolveu um refresh_token. Isso geralmente " +
          "acontece se essa conta já autorizou este app antes. Revogue o " +
          "acesso em https://myaccount.google.com/permissions e rode o " +
          "script de novo."
      );
    }
  } catch (err) {
    console.error("Erro ao trocar o código por tokens:", err);
    res.end("Ocorreu um erro. Veja o terminal.");
  } finally {
    server.close();
    process.exit(0);
  }
});

server.listen(PORT);