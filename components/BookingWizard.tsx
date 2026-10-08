"use client";

import { useEffect, useMemo, useState } from "react";
import { establishment } from "@/config/establishment";
import { TimeSlot } from "@/lib/types";

function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Formata o telefone enquanto o cliente digita: (11) 99999-9999
function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10)
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

// Data de hoje no horário de Brasília (formato AAAA-MM-DD).
// Evita o bug de, à noite, o sistema já considerar o dia seguinte.
function todayISO() {
  return new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
}

export function BookingWizard() {
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [staffId, setStaffId] = useState<string | null>(null);
  const [date, setDate] = useState<string>(todayISO());
  const [time, setTime] = useState<string | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<
    | { status: "idle" }
    | { status: "success"; message: string }
    | { status: "error"; message: string }
  >({ status: "idle" });

  const service = useMemo(
    () => establishment.services.find((s) => s.id === serviceId) ?? null,
    [serviceId]
  );
  const staff = useMemo(
    () => establishment.staff.find((s) => s.id === staffId) ?? null,
    [staffId]
  );

  // Busca os horários sempre que a data OU o profissional mudam
  useEffect(() => {
    if (!date || !staffId) {
      setSlots([]);
      return;
    }
    setLoadingSlots(true);
    setTime(null);

    fetch(`/api/availability?date=${date}&staffId=${staffId}`)
      .then((res) => res.json())
      .then((data) => setSlots(data.slots ?? []))
      .catch(() => setSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [date, staffId]);

  // O telefone precisa ter DDD + número (10 ou 11 dígitos)
  const phoneDigits = customerPhone.replace(/\D/g, "");
  const phoneValid = phoneDigits.length === 10 || phoneDigits.length === 11;

  const canConfirm =
    service && staff && date && time && customerName.trim() && phoneValid;

  async function handleConfirm() {
    if (!canConfirm) return;
    setSubmitting(true);
    setResult({ status: "idle" });

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          staffId,
          date,
          time,
          customerName,
          customerPhone,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setResult({ status: "error", message: data.error ?? "Erro ao agendar." });
        return;
      }

      setResult({
        status: "success",
        message: `Agendamento confirmado para ${date} às ${time}. Te esperamos!`,
      });

      setServiceId(null);
      setStaffId(null);
      setTime(null);
      setCustomerName("");
      setCustomerPhone("");
    } catch {
      setResult({ status: "error", message: "Erro de conexão. Tente novamente." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="agendamento" className="px-6 md:px-12 py-16">
      <div className="bg-surface border border-border rounded-card p-6 md:p-10">
        <h2 className="font-heading text-3xl font-bold mb-8">Agende seu horário</h2>

        <div className="grid md:grid-cols-4 gap-8">
          {/* Coluna 1: Serviço */}
          <div>
            <h3 className="text-sm font-semibold text-text-muted mb-4 uppercase tracking-wide">
              1. Escolha o serviço
            </h3>
            <div className="flex flex-col gap-3">
              {establishment.services.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setServiceId(s.id)}
                  className={`text-left border rounded-card px-4 py-3 transition ${
                    serviceId === s.id
                      ? "border-primary bg-surface-2"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <p className="font-medium">{s.name}</p>
                  <p className="text-sm text-text-muted">{formatPrice(s.priceCents)}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Coluna 2: Profissional */}
          <div>
            <h3 className="text-sm font-semibold text-text-muted mb-4 uppercase tracking-wide">
              2. Escolha o profissional
            </h3>
            <div className="flex flex-col gap-3">
              {establishment.staff.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStaffId(s.id)}
                  className={`flex items-center gap-3 text-left border rounded-card px-4 py-3 transition ${
                    staffId === s.id
                      ? "border-primary bg-surface-2"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="w-14 h-14 rounded-full bg-surface-2 overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.photo} alt={s.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <p className="font-medium">{s.name}</p>
                    <p className="text-sm text-text-muted">★ {s.rating}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Coluna 3: Data e hora */}
          <div>
            <h3 className="text-sm font-semibold text-text-muted mb-4 uppercase tracking-wide">
              3. Escolha a data e hora
            </h3>
            <input
              type="date"
              min={todayISO()}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-surface-2 border border-border rounded-card px-4 py-3 mb-4 text-text-main"
            />

            {!staffId ? (
              <p className="text-sm text-text-muted">
                Escolha um profissional para ver os horários disponíveis.
              </p>
            ) : loadingSlots ? (
              <p className="text-sm text-text-muted">Carregando horários...</p>
            ) : slots.length === 0 ? (
              <p className="text-sm text-text-muted">
                Estabelecimento fechado nesse dia.
              </p>
            ) : slots.every((s) => !s.available) ? (
              <p className="text-sm text-text-muted">
                {date === todayISO()
                  ? "Não há mais horários disponíveis hoje. Tente outra data."
                  : "Nenhum horário disponível nesta data. Tente outro dia ou profissional."}
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {slots.map((slot) => (
                  <button
                    key={slot.time}
                    disabled={!slot.available}
                    onClick={() => setTime(slot.time)}
                    className={`text-sm py-2 rounded-card border transition ${
                      time === slot.time
                        ? "bg-primary text-background border-primary"
                        : slot.available
                        ? "border-border hover:border-primary/50"
                        : "border-border text-text-muted/40 line-through cursor-not-allowed"
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Coluna 4: Resumo + dados do cliente */}
          <div>
            <h3 className="text-sm font-semibold text-text-muted mb-4 uppercase tracking-wide">
              4. Confirmar
            </h3>

            <div className="bg-surface-2 border border-border rounded-card p-4 mb-4 text-sm space-y-2">
              <p>
                <span className="text-text-muted">Serviço: </span>
                {service ? service.name : "—"}
              </p>
              <p>
                <span className="text-text-muted">Profissional: </span>
                {staff ? staff.name : "—"}
              </p>
              <p>
                <span className="text-text-muted">Data: </span>
                {date || "—"}
              </p>
              <p>
                <span className="text-text-muted">Horário: </span>
                {time || "—"}
              </p>
              <p className="pt-2 border-t border-border font-semibold">
                Total: {service ? formatPrice(service.priceCents) : "—"}
              </p>
            </div>

            <input
              type="text"
              placeholder="Seu nome"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full bg-surface-2 border border-border rounded-card px-4 py-3 mb-3 text-text-main placeholder:text-text-muted"
            />

            <div className="mb-4">
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="WhatsApp: (11) 99999-9999"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(formatPhone(e.target.value))}
                className="w-full bg-surface-2 border border-border rounded-card px-4 py-3 text-text-main placeholder:text-text-muted"
              />
              {customerPhone && !phoneValid && (
                <p className="text-xs text-text-muted mt-1">
                  Informe o DDD + número (ex: (11) 99999-9999)
                </p>
              )}
            </div>

            <button
              disabled={!canConfirm || submitting}
              onClick={handleConfirm}
              className="w-full bg-primary text-background font-semibold py-3 rounded-card hover:bg-primary-dark transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? "Confirmando..." : "Confirmar agendamento"}
            </button>

            {result.status === "success" && (
              <p className="text-sm text-green-400 mt-3">{result.message}</p>
            )}
            {result.status === "error" && (
              <p className="text-sm text-red-400 mt-3">{result.message}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}