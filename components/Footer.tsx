import { establishment } from "@/config/establishment";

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
          <p>Segunda a Sábado: 09h às 20h</p>
          <p>Domingo: Fechado</p>
        </div>
      </div>
      <p className="text-text-muted text-xs mt-10">
        © {new Date().getFullYear()} {establishment.name}. Todos os direitos reservados.
      </p>
    </footer>
  );
}