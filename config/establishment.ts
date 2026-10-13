// ============================================================
// ARQUIVO DE CONFIGURAÇÃO DO ESTABELECIMENTO
// ============================================================
// Único arquivo que você edita para "reskinar" o projeto inteiro
// para um novo cliente. Cores, textos, contato, serviços e
// barbeiros vêm todos daqui.
// ============================================================

export const establishment = {
  name: "Barbearia Exclusiva",
  tagline: "ESTILO • CONFIANÇA • ATITUDE",
  headline: "Seu estilo,",
  headlineHighlight: "nossa paixão.",
  subheadline: "Agende seu horário e viva a melhor experiência de barbearia.",
  logo: "/logo.svg",
  heroImage: "/hero.jpg",

  theme: {
    colorPrimary: "#D4A34A",
    colorPrimaryDark: "#B4863A",
    colorBackground: "#0D0D0D",
    colorSurface: "#1A1A1A",
    colorSurface2: "#242424",
    colorTextMain: "#F5F5F5",
    colorTextMuted: "#A3A3A3",
    colorBorder: "#333333",
    fontHeading: "'Playfair Display', serif",
    fontBody: "'Inter', sans-serif",
    radiusCard: "0.75rem",
  },

  contact: {
    phone: "(11) 99999-9999",
    whatsapp: "5511999999999",
    email: "andersonbcamposbr@gmail.com",
    address: "Rua das Estrelas, 123 - São Paulo - SP",
    instagram: "https://instagram.com/seuinstagram",
    facebook: "https://facebook.com/suapagina",
  },

  openingHours: {
    0: null,
    1: { start: "09:00", end: "20:00" },
    2: { start: "09:00", end: "20:00" },
    3: { start: "09:00", end: "20:00" },
    4: { start: "09:00", end: "20:00" },
    5: { start: "09:00", end: "20:00" },
    6: { start: "09:00", end: "20:00" },
  },

  slotDurationMinutes: 30,

  // Horário usado quando o lojista cria um evento de DIA INTEIRO chamado
  // "Aberto" em um dia normalmente fechado (ex: abrir um domingo).
  specialOpenHours: { start: "09:00", end: "14:00" },

  services: [
    { id: "corte", name: "Corte de Cabelo", priceCents: 5000, durationMinutes: 30 },
    { id: "barba", name: "Barba", priceCents: 4000, durationMinutes: 20 },
    { id: "corte-barba", name: "Corte + Barba", priceCents: 8000, durationMinutes: 50 },
    { id: "sobrancelha", name: "Sobrancelha", priceCents: 2000, durationMinutes: 10 },
    { id: "combo-completo", name: "Corte + Barba + Sobrancelha", priceCents: 10000, durationMinutes: 60 },
  ],

  staff: [
    { id: "lucas", name: "Lucas Ferreira", photo: "/staff/lucas.jpg", rating: 4.9 },
    { id: "gabriel", name: "Gabriel Santos", photo: "/staff/gabriel.jpg", rating: 4.8 },
    { id: "rafael", name: "Rafael Lima", photo: "/staff/rafael.jpg", rating: 4.9 },
    { id: "matheus", name: "Matheus Alves", photo: "/staff/matheus.jpg", rating: 4.7 },
  ],
} as const;

export type Establishment = typeof establishment;