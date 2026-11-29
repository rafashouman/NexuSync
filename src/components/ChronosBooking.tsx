"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Check, Download, Scissors, UserRound } from "lucide-react";
import { bookSalon, getSalonSlots, type SalonSlots } from "@/app/actions/salaoAgenda";
import { calendarIcs, longDate, minutes, shortDate } from "@/components/agenda/engine";
import { ANY, SALON, SALON_AGENDA, SALON_SERVICES, SALON_TEAM, memberName, type SalonService } from "@/components/agenda/salon-demo";

const control = "rounded-xl border border-stone-300 bg-white px-4 py-3 text-stone-950";
const chip = (on: boolean) =>
  `rounded-full border px-4 py-2 text-sm font-semibold transition ${on ? "border-[#315840] bg-[#315840] text-white" : "border-stone-300 bg-white text-stone-800 hover:border-[#315840]"}`;
const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

type Receipt = { date: string; time: string; service: string; name: string; resource: string; durationMin: number };

/**
 * Chronos: demonstração da agenda NexuSync para salões. Mesmo motor da agenda da Luzinete (grade, bloqueios,
 * antecedência, intervalo), com duração por serviço e dois profissionais. Grava no banco da demonstração.
 */
export default function ChronosBooking() {
  const [service, setService] = useState<SalonService>(SALON_SERVICES[0]);
  const [resource, setResource] = useState<string>(ANY);
  const [slots, setSlots] = useState<SalonSlots | null | undefined>(undefined);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [agenda, setAgenda] = useState(false);
  const [revision, setRevision] = useState(0);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  // Identificador do pedido: o mesmo em reenvios (rede que caiu), novo depois de cada reserva. Só nasce no navegador.
  const request = useRef("");

  useEffect(() => {
    let alive = true;
    getSalonSlots(service.id, resource).catch(() => null).then((result) => {
      if (!alive) return;
      setSlots(result);
      const days = result ? Object.keys(result.availability.slots) : [];
      setDate((current) => (days.includes(current) ? current : days[0] ?? ""));
    });
    return () => { alive = false; };
  }, [service, resource, revision]);

  const days = useMemo(() => (slots ? Object.keys(slots.availability.slots) : []), [slots]);
  const times = slots && date ? slots.availability.slots[date]?.salao ?? [] : [];

  async function confirm(event: React.FormEvent) {
    event.preventDefault();
    if (!date || !time || busy) return;
    setBusy(true);
    setMessage("");
    request.current ||= newId();
    try {
      const result = await bookSalon({ requestId: request.current, website, booking: { service: service.id, resource, date, time, name } });
      if (result.status === "ok") {
        setReceipts((prev) => [...prev, { date, time, service: service.name, name: name.trim(), resource: result.resource, durationMin: service.minutes }]);
        setMessage(`Horário confirmado: ${longDate(date)}, às ${time}, com ${memberName(result.resource)}. Serviço: ${service.name}.`);
        request.current = "";
        setTime("");
      } else if (result.status === "campo") setMessage(result.error);
      else if (result.status === "tomado") setMessage("Esse horário acabou de ser reservado. Escolha outro.");
      else if (result.status === "limite") setMessage("Muitas tentativas seguidas. Aguarde alguns minutos.");
      else setMessage("Não foi possível confirmar agora. Tente de novo.");
      setRevision((n) => n + 1);
    } catch {
      setMessage("Sem conexão. Confira a internet e tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  function calendarLink(receipt: Receipt) {
    const ics = calendarIcs({
      utcOffset: SALON_AGENDA.utcOffset, date: receipt.date, time: receipt.time, durationMin: receipt.durationMin, now: new Date(),
      uid: `chronos-${receipt.date}-${receipt.time}`, summary: `${receipt.service} · ${SALON.name}`, description: `Com ${memberName(receipt.resource)}.`,
    });
    return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
  }

  // Ocupação do dia por profissional: só horários e duração vêm do servidor; nomes, só das reservas feitas aqui.
  const dayBookings = (slots?.booked ?? []).filter((item) => item.date === date).sort((a, b) => minutes(a.time) - minutes(b.time));

  return (
    <section className="overflow-hidden rounded-3xl bg-[#faf6ee] text-stone-900">
      <header className="flex flex-wrap items-center justify-between gap-5 bg-[#293e35] p-6 text-[#fbf3e2] sm:p-10">
        <div>
          <Scissors size={26} aria-hidden="true" />
          <h2 className="mt-3 font-serif text-4xl">{SALON.name}</h2>
          <p className="mt-2 text-sm">{SALON.place}</p>
        </div>
        <button type="button" className="rounded-full border border-white/50 px-5 py-3" data-tour="dashboard" aria-pressed={agenda} onClick={() => setAgenda(!agenda)}>
          {agenda ? "Voltar ao agendamento" : "Ver agenda do salão"}
        </button>
      </header>

      <form onSubmit={confirm} className="p-5 sm:p-10">
        <fieldset disabled={busy} className="space-y-8">
          {!agenda && (
            <section>
              <h3 className="mb-4 text-xl font-bold">Qual serviço você quer marcar?</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {SALON_SERVICES.map((item) => (
                  <button type="button" data-tour="service" key={item.id} aria-pressed={item.id === service.id}
                    onClick={() => { setService(item); setTime(""); setMessage(""); }}
                    className={`rounded-xl border p-4 text-left ${item.id === service.id ? "border-[#315840] bg-[#e5ecdf]" : "border-stone-300 bg-white"}`}>
                    <strong>{item.name}</strong>
                    <span className="mt-1 block text-sm">{item.detail}</span>
                    <span className="mt-3 block font-bold">R$ {item.price} · {item.minutes} min</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section>
            <h3 className="mb-3 flex items-center gap-2 font-bold"><UserRound size={18} aria-hidden="true" /> Com quem?</h3>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Profissional">
              {[{ id: ANY, name: "Sem preferência", role: "primeiro horário livre" }, ...SALON_TEAM].map((member) => (
                <button key={member.id} type="button" aria-pressed={resource === member.id} className={chip(resource === member.id)}
                  onClick={() => { setResource(member.id); setTime(""); setMessage(""); }}>
                  {member.name}<span className="ml-1 font-normal opacity-75">· {member.role}</span>
                </button>
              ))}
            </div>
          </section>

          <section data-tour="date">
            <h3 className="mb-3 flex items-center gap-2 font-bold"><CalendarDays size={18} aria-hidden="true" /> {agenda ? "Agenda do dia" : "Escolha o dia"}</h3>
            {slots === undefined && <p role="status">Consultando a agenda…</p>}
            {slots === null && <p role="status">Agenda indisponível. <button type="button" className="underline" onClick={() => setRevision((n) => n + 1)}>Tentar novamente</button></p>}
            {slots && days.length === 0 && <p>Sem horários livres para {service.name.toLowerCase()} nas próximas semanas.</p>}
            {slots && days.length > 0 && (
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2" role="group" aria-label="Dias com horário livre">
                {days.map((day) => (
                  <button key={day} type="button" aria-pressed={day === date} className={`${chip(day === date)} shrink-0`}
                    onClick={() => { setDate(day); setTime(""); setMessage(""); }}>
                    {longDate(day).split(",")[0]} <span className="font-normal">{shortDate(day).slice(0, 5)}</span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {slots && date && (
            <section>
              <h3 className="mb-3 font-bold">{agenda ? `Ocupação · ${longDate(date)}` : `Horários livres · ${longDate(date)}`} <span className="font-normal text-stone-600">· horário de Brasília</span></h3>
              {agenda ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {SALON_TEAM.map((member) => {
                    const list = dayBookings.filter((item) => item.resource === member.id);
                    return (
                      <div key={member.id} className="rounded-xl border border-stone-300 bg-white p-4">
                        <p className="font-bold">{member.name} <span className="font-normal text-stone-600">· {member.role}</span></p>
                        {list.length === 0 ? <p className="mt-2 text-sm text-stone-600">Nenhum horário reservado.</p> : (
                          <ul className="mt-2 space-y-1 text-sm">
                            {list.map((item) => {
                              const mine = receipts.find((r) => r.date === item.date && r.time === item.time && r.resource === item.resource);
                              return <li key={`${item.time}-${item.resource}`}><b>{item.time}</b> · {item.durationMin} min · {mine ? `${mine.name} · ${mine.service}` : "Reservado"}</li>;
                            })}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : times.length === 0 ? <p>Sem horários neste dia.</p> : (
                <div className="flex flex-wrap gap-2">
                  {times.map((slot) => (
                    <button key={slot} type="button" aria-pressed={time === slot} onClick={() => { setTime(slot); setMessage(""); }}
                      className={`${control} aria-pressed:border-green-900 aria-pressed:bg-green-100`}>{slot}</button>
                  ))}
                </div>
              )}
            </section>
          )}

          {!agenda && (
            <div className="flex flex-wrap items-end gap-4">
              <label className="font-bold">Como podemos chamar você?
                <input required minLength={2} maxLength={24} autoComplete="given-name" className={`${control} mt-2 block w-full`} value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label className="sr-only" aria-hidden="true">Não preencha<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
              <button data-tour="confirm" disabled={!time || name.trim().length < 2 || busy} className="rounded-xl bg-[#293e35] px-6 py-3 font-bold text-white disabled:opacity-50">
                <Check size={17} className="mr-2 inline" aria-hidden="true" />{busy ? "Confirmando…" : time ? `Confirmar ${time}` : "Escolha um horário"}
              </button>
            </div>
          )}
        </fieldset>

        <p role="status" className="mt-4 font-semibold">{message}</p>
        {receipts.length > 0 && !agenda && (
          <ul className="mt-4 space-y-2">
            {receipts.map((receipt) => (
              <li key={`${receipt.date}-${receipt.time}-${receipt.resource}`} className="flex flex-wrap items-center gap-3 rounded-xl border border-[#315840]/40 bg-[#e5ecdf] p-3 text-sm">
                <span><b>{shortDate(receipt.date)} · {receipt.time}</b> · {receipt.service} com {memberName(receipt.resource)}</span>
                <a className="inline-flex items-center gap-1 font-semibold underline" href={calendarLink(receipt)} download={`chronos-${receipt.date}-${receipt.time.replace(":", "h")}.ics`}>
                  <Download size={14} aria-hidden="true" /> Adicionar ao calendário
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-6 text-xs text-stone-600">Demonstração: os horários ficam guardados por {SALON.retentionDays} dias depois do atendimento. Na versão do seu negócio, pedimos o WhatsApp e o painel mostra a agenda da equipe.</p>
      </form>
    </section>
  );
}
