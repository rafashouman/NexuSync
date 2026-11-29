/**
 * Chronos: demonstração da agenda NexuSync para salões e barbearias (Estúdio Navalha & Fio, fictício).
 * Mesmo motor da agenda da Luzinete, com serviços de durações diferentes e dois profissionais.
 * Para um cliente real: troque nomes, serviços, preços, grade e bloqueios, e passe a pedir WhatsApp.
 */
import { cleanLine, type AgendaConfig } from "./engine";

export type SalonMode = "salao";

export const SALON = {
  name: "Estúdio Navalha & Fio",
  place: "Barbearia e salão · Porto Alegre, RS",
  /** Dias depois do atendimento em que a reserva some do banco (demonstração). */
  retentionDays: 7,
};

export const SALON_SERVICES = [
  { id: "corte", name: "Corte de cabelo", detail: "Lavagem, corte e finalização", minutes: 45, price: 65 },
  { id: "barba", name: "Barba na toalha quente", detail: "Desenho, navalha e hidratação", minutes: 30, price: 40 },
  { id: "escova", name: "Escova e finalização", detail: "Lavagem e modelagem dos fios", minutes: 60, price: 85 },
  { id: "corte-barba", name: "Corte e barba", detail: "Atendimento completo na mesma visita", minutes: 75, price: 95 },
] as const;
export type SalonService = (typeof SALON_SERVICES)[number];

export const SALON_TEAM = [
  { id: "ana", name: "Ana", role: "Cabeleireira" },
  { id: "bruno", name: "Bruno", role: "Barbeiro" },
] as const;
export const ANY = "qualquer";

export const SALON_AGENDA: AgendaConfig<SalonMode> = {
  modes: ["salao"],
  durationMin: 45,
  gapMin: 10,
  stepMin: 15,
  noticeHours: 1,
  windowDays: 21,
  utcOffset: "-03:00",
  weekly: [
    { weekdays: [2, 3, 4, 5], start: "09:00", end: "12:00", modes: ["salao"] },
    { weekdays: [2, 3, 4, 5], start: "13:30", end: "19:00", modes: ["salao"] },
    { weekdays: [6], start: "09:00", end: "14:00", modes: ["salao"], resources: ["bruno"] },
  ],
  blocks: [
    { date: "2026-12-25", reason: "Natal" },
    { date: "2027-01-01", reason: "Confraternização Universal" },
  ],
  resources: SALON_TEAM,
};

export const getService = (id: unknown) => SALON_SERVICES.find((service) => service.id === id);
export const validResource = (id: unknown): id is string => id === ANY || SALON_TEAM.some((member) => member.id === id);
export const memberName = (id?: string) => SALON_TEAM.find((member) => member.id === id)?.name ?? "Sem preferência";

export type SalonBooking = { service: string; resource: string; date: string; time: string; name: string };

/** Valida o pedido de horário (o servidor sempre revalida). Demonstração: só o primeiro nome, sem telefone. */
export function parseSalonBooking(raw: unknown): { data: SalonBooking; error?: string } | null {
  if (!raw || typeof raw !== "object") return null;
  const input = raw as Record<string, unknown>;
  if (typeof input.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return null;
  if (typeof input.time !== "string" || !/^\d{2}:\d{2}$/.test(input.time)) return null;
  if (!getService(input.service) || !validResource(input.resource)) return null;
  const name = cleanLine(input.name, 24);
  return {
    data: { service: input.service as string, resource: input.resource as string, date: input.date, time: input.time, name },
    error: name.length < 2 ? "Escreva como podemos chamar você." : undefined,
  };
}
