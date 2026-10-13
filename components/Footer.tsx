import Link from "next/link";
import { establishment } from "@/config/establishment";

const dayNames = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

// 09:00 -> 09h | 09:30 -> 09h30
function formatHour(h: string) {
  return h.replace(":00", "h").replace(":", "h");
}

export function Footer() {
  return (
    <footer id="contato" className="px-6 md:px-12 py-12 border-t border-border">
      <div className="grid md:grid-cols-3 gap-8 text-sm">
        <div>
          <p className="font-heading text-lg font-semibold mb-2">{establishment.name}</p>
          <p className="text-text-muted">{establishment.subheadline}</p>
        </div>

        <div>
          <p className="text-text-muted mb-2">Contato</p>
          <p>{establishment.contact.phone}</p>
          <p>{establishment.contact.email}</p>
          <p>{establishment.contact.address}</p>
        </div>

        <div>
          <p className="text-text-muted mb-2">Horário</p>
          {([1, 2, 3, 4, 5, 6, 0] as const).map((d) => {
            const h = establishment.openingHours[d];
            return (
              <p key={d}>
                {dayNames[d]}:{" "}
                {h ? `${formatHour(h.start)} às ${formatHour(h.end)}` : "Fechado"}
              </p>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 mt-10 text-text-muted text-xs">
        <p>
          © {new Date().getFullYear()} {establishment.name}. Todos os direitos reservados.
        </p>
        <Link href="/privacidade" className="underline hover:text-text-main">
          Política de Privacidade
        </Link>
      </div>
    </footer>
  );
}