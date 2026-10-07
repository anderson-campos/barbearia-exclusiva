import { establishment } from "@/config/establishment";

export function Header() {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 md:px-12 bg-background/95 backdrop-blur border-b border-border">
      <div className="flex items-center gap-2">
        <span className="text-primary text-xl">✂</span>
        <div className="leading-tight">
          <p className="text-xs tracking-widest text-text-muted">
            {establishment.name.split(" ")[0].toUpperCase()}
          </p>
          <p className="font-heading text-lg font-semibold">
            {establishment.name.split(" ").slice(1).join(" ").toUpperCase()}
          </p>
        </div>
      </div>

      <nav className="hidden md:flex gap-8 text-sm text-text-muted">
        <a href="#inicio" className="hover:text-text-main transition">Início</a>
        <a href="#servicos" className="hover:text-text-main transition">Serviços</a>
        <a href="#barbeiros" className="hover:text-text-main transition">Barbeiros</a>
        <a href="#contato" className="hover:text-text-main transition">Contato</a>
      </nav>

      <a
        href="#agendamento"
        className="border border-primary text-primary text-sm font-medium px-4 py-2 rounded-card hover:bg-primary hover:text-background transition"
      >
        Agendar
      </a>
    </header>
  );
}