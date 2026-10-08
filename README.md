# 💈 Barbearia Exclusiva — Sistema de Agendamento Online

Site institucional com agendamento automático integrado ao **Google Calendar**.
O cliente escolhe serviço, profissional, data e horário diretamente no site,
e o compromisso é criado automaticamente na agenda do estabelecimento —
sem intervenção manual, sem duplo agendamento, sem necessidade de banco de dados.

🔗 **Demo ao vivo:** [barbearia-exclusiva.vercel.app](https://barbearia-exclusiva-xxxx.vercel.app)
*(substitua pela sua URL real da Vercel)*

---

## ✨ Funcionalidades

- 🎨 **Landing page responsiva**, totalmente personalizável via arquivo de configuração
- 📅 **Agendamento em 4 passos**: serviço → profissional → data/hora → confirmação
- 🔄 **Disponibilidade em tempo real**, consultada diretamente no Google Calendar
- ✅ **Criação automática de evento** no Google Calendar ao confirmar um agendamento
- 🔒 **Revalidação de conflito**: evita que dois clientes agendem o mesmo horário
- 🗂️ **Sem banco de dados** — o Google Calendar é a única fonte de verdade dos agendamentos

---

## 🛠️ Stack utilizada

| Camada | Tecnologia |
|---|---|
| Framework | [Next.js 14](https://nextjs.org) (App Router) |
| Linguagem | TypeScript |
| Estilização | Tailwind CSS |
| Integração | [Google Calendar API](https://developers.google.com/calendar) (OAuth 2.0) |
| Hospedagem | [Vercel](https://vercel.com) |

---

## 📁 Estrutura do projeto
