import { establishment } from "@/config/establishment";

export function Hero() {
  return (
    <section
      id="inicio"
      className="relative min-h-[70vh] flex items-center px-6 md:px-12 py-20 bg-cover bg-center"
      style={{
        backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0.9) 30%, rgba(0,0,0,0.4)), url(${establishment.heroImage})`,
      }}
    >
      <div className="max-w-xl">
        <p className="text-primary text-sm tracking-widest mb-4">
          {establishment.tagline}
        </p>
        <h1 className="font-heading text-4xl md:text-6xl font-bold leading-tight mb-6">
          {establishment.headline}
          <br />
          <span className="text-primary">{establishment.headlineHighlight}</span>
        </h1>
        <p className="text-text-muted mb-8 max-w-md">
          {establishment.subheadline}
        </p>
        <a
          href="#agendamento"
          className="inline-block bg-primary text-background font-semibold px-6 py-3 rounded-card hover:bg-primary-dark transition"
        >
          Agendar agora
        </a>
      </div>
    </section>
  );
}