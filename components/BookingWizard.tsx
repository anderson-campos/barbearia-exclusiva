"use client";

import { useEffect, useMemo, useState } from "react";
import { establishment } from "@/config/establishment";
import { TimeSlot } from "@/lib/types";

function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function todayISO() {
  return new Date().toISOString().split("T")[0];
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

  const canConfirm =
    service && staff && date && time && customerName.trim() && customerPhone.trim();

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
                  <div className="w-16 h-16 rounded-full bg-surface-2 overflow-hidden shrink-0">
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
                Nenhum horário disponível nesta data. Tente outro dia ou profissional.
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
            <input
              type="tel"
              placeholder="Seu WhatsApp"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full bg-surface-2 border border-border rounded-card px-4 py-3 mb-4 text-text-main placeholder:text-text-muted"
            />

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