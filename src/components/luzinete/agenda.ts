/** Regras da agenda, usadas no navegador e no servidor. Datas "AAAA-MM-DD" e horas "HH:MM" no horário de Brasília.
 *  O cálculo de horários vem do motor compartilhado (`components/agenda/engine.ts`); aqui fica só o que é da Luzinete. */
import {
  addDays, availabilityFor, calendarIcs, cleanLine, digits, longDate, maskPhone, monthLabel, shortDate, startsAtIn, todayAt, utcDate, validWhatsApp,
  type AgendaConfig, type Availability as EngineAvailability, type Booked as EngineBooked, type Slots as EngineSlots,
} from "@/components/agenda/engine";
import { AGENDA, BLOCKS, MODE_LABEL, WEEKLY, type Mode } from "./data";

export { addDays, longDate, maskPhone, monthLabel, shortDate, utcDate };

export const NOTE_MAX = 300;
export const NAME_MAX = 80;

export type Booked = EngineBooked;
export type Slots = EngineSlots<Mode>;
export type Availability = EngineAvailability<Mode>;

/** A terapeuta é uma só: a reserva ocupa o horário nas duas modalidades. */
export const LUZINETE_AGENDA: AgendaConfig<Mode> = {
  modes: ["presencial", "online"],
  durationMin: AGENDA.durationMin,
  gapMin: AGENDA.gapMin,
  noticeHours: AGENDA.noticeHours,
  windowDays: AGENDA.windowDays,
  utcOffset: AGENDA.utcOffset,
  weekly: WEEKLY,
  blocks: BLOCKS,
};

export const startsAt = (date: string, time: string) => startsAtIn(AGENDA.utcOffset, date, time);

/** Data de hoje em Brasília. */
export const todayIn = (now: Date) => todayAt(AGENDA.utcOffset, now);

/** Grade semanal menos bloqueios, sessões já reservadas e horários em cima da hora. */
export function availability(now: Date, booked: Booked[]): Availability {
  return availabilityFor(LUZINETE_AGENDA, now, booked);
}

export type BookingData = {
  date: string;
  time: string;
  mode: Mode;
  name: string;
  whatsapp: string;
  email: string;
  firstSession: boolean;
  note: string;
};

export type FieldErrors = Partial<Record<"name" | "whatsapp" | "email" | "firstSession" | "consent", string>>;

const line = cleanLine;

/** Valida o formulário. `null` quando data, hora ou modalidade não fazem sentido. */
export function parseBooking(input: unknown): { data: BookingData; errors: FieldErrors } | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  if (typeof raw.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw.date)) return null;
  if (typeof raw.time !== "string" || !/^\d{2}:\d{2}$/.test(raw.time)) return null;
  if (raw.mode !== "presencial" && raw.mode !== "online") return null;

  const name = line(raw.name, NAME_MAX);
  const phone = digits(typeof raw.whatsapp === "string" ? raw.whatsapp : "");
  const email = line(raw.email, 120);
  const errors: FieldErrors = {};
  if (name.split(" ").length < 2) errors.name = "Escreva seu nome e sobrenome.";
  if (!validWhatsApp(phone)) errors.whatsapp = "Informe o WhatsApp com DDD, por exemplo (11) 98765-4321.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Confira o e-mail ou deixe o campo vazio.";
  if (typeof raw.firstSession !== "boolean") errors.firstSession = "Diga se é a sua primeira sessão.";
  if (raw.consent !== true) errors.consent = "Para agendar, aceite a Política de Privacidade.";

  return {
    data: {
      date: raw.date,
      time: raw.time,
      mode: raw.mode,
      name,
      whatsapp: maskPhone(phone),
      email,
      firstSession: raw.firstSession === true,
      note: line(raw.note, NOTE_MAX),
    },
    errors,
  };
}

/** Aviso para a terapeuta. A observação só entra na mensagem que a própria pessoa envia. */
export function bookingMessage(data: BookingData, { saved = true, withNote = true } = {}) {
  return [
    saved ? "🌿 *Novo agendamento*" : "🌿 *Pedido de agendamento* (ainda não reservado no site)",
    `👤 ${data.name}`,
    `📅 ${shortDate(data.date)} às ${data.time}`,
    `📍 ${MODE_LABEL[data.mode]}`,
    `📱 ${data.whatsapp}`,
    data.firstSession ? "✨ Primeira sessão" : "",
    withNote && data.note ? `📝 ${data.note}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}

/** Arquivo para "Adicionar ao calendário". */
export function calendarFile(data: Pick<BookingData, "date" | "time" | "mode">, now: Date) {
  return calendarIcs({
    utcOffset: AGENDA.utcOffset, date: data.date, time: data.time, durationMin: AGENDA.durationMin, now, uid: "luzinete",
    summary: "Sessão de TRG com Luzinete", description: `Atendimento ${MODE_LABEL[data.mode].toLowerCase()}.`,
  });
}
