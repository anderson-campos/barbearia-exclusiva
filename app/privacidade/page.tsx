import type { Metadata } from "next";
import Link from "next/link";
import { establishment } from "@/config/establishment";
import { Footer } from "@/components/Footer";

// Atualize esta data sempre que alterar o texto desta página.
const LAST_UPDATE = "outubro de 2026";

export const metadata: Metadata = {
  title: `Política de Privacidade | ${establishment.name}`,
  description: `Como a ${establishment.name} trata os dados informados no agendamento online.`,
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="font-heading text-xl font-semibold mb-3">{title}</h2>
      <div className="space-y-3 text-text-muted leading-relaxed">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  const { name, contact } = establishment;

  return (
    <main>
      <header className="px-6 md:px-12 py-4 border-b border-border">
        <Link href="/" className="text-primary text-sm hover:underline">
          ← Voltar ao site
        </Link>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="font-heading text-3xl md:text-4xl font-bold mb-2">
          Política de Privacidade
        </h1>
        <p className="text-text-muted text-sm mb-10">
          {name} · Última atualização: {LAST_UPDATE}
        </p>

        <Section title="1. Quem somos">
          <p>
            Esta página explica como a {name} trata as informações fornecidas por
            você no agendamento online deste site. Para qualquer dúvida, fale
            conosco pelo e-mail {contact.email} ou pelo telefone {contact.phone}.
          </p>
        </Section>

        <Section title="2. Quais dados coletamos">
          <p>Ao agendar um horário, pedimos apenas o necessário para o atendimento:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>seu nome;</li>
            <li>seu número de WhatsApp (com DDD);</li>
            <li>o serviço, o profissional, a data e o horário que você escolheu.</li>
          </ul>
        </Section>

        <Section title="3. Para que usamos">
          <p>
            Usamos esses dados somente para confirmar e organizar o seu atendimento
            e, se necessário, entrar em contato sobre o agendamento (por exemplo,
            para avisar sobre uma mudança de horário).
          </p>
        </Section>

        <Section title="4. Onde os dados ficam guardados">
          <p>
            Este site não mantém banco de dados próprio. Cada agendamento é
            registrado como um evento na agenda Google (Google Agenda) da {name}, e
            fica acessível apenas a quem administra essa agenda. A hospedagem do
            site é feita pela Vercel, que processa as requisições necessárias para
            o site funcionar.
          </p>
        </Section>

        <Section title="5. Compartilhamento">
          <p>
            Não vendemos seus dados nem os compartilhamos com terceiros para
            publicidade. Eles ficam disponíveis para a {name} e para o Google, que
            fornece a agenda onde o agendamento é registrado.
          </p>
        </Section>

        <Section title="6. Como o site usa a agenda Google">
          <p>
            Para funcionar, o site acessa a agenda Google da {name}, mediante
            autorização concedida pelo(a) responsável pelo negócio. Esse acesso é
            usado apenas para:
          </p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              consultar os eventos da agenda (horários e títulos), a fim de
              identificar horários ocupados e dias de abertura ou fechamento;
            </li>
            <li>criar o evento correspondente quando um agendamento é confirmado.</li>
          </ul>
          <p>
            Essas informações não são usadas para publicidade nem transferidas a
            terceiros. A credencial de acesso é guardada como variável protegida no
            servidor de hospedagem e nunca é exposta no navegador. O(a)
            responsável pode revogar o acesso a qualquer momento em
            myaccount.google.com/permissions.
          </p>
          <p>
            O uso das informações recebidas das APIs do Google segue a Política de
            Dados do Usuário dos Serviços de API do Google, incluindo os requisitos
            de Uso Limitado.
          </p>
        </Section>

        <Section title="7. Por quanto tempo guardamos">
          <p>
            Os dados permanecem na agenda enquanto o evento existir. A {name} pode
            excluir um agendamento a qualquer momento, o que remove as
            informações associadas a ele.
          </p>
        </Section>

        <Section title="8. Seus direitos">
          <p>
            Conforme a Lei Geral de Proteção de Dados (LGPD), você pode solicitar
            acesso, correção ou exclusão dos seus dados. Para isso, escreva para{" "}
            {contact.email}.
          </p>
        </Section>

        <Section title="9. Alterações">
          <p>
            Podemos atualizar esta política. A versão em vigor é sempre a publicada
            nesta página, com a data da última atualização no topo.
          </p>
        </Section>
      </div>

      <Footer />
    </main>
  );
}