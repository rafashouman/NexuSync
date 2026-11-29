/**
 * Motor de agenda da Plataforma NexuSync, usado no navegador e no servidor.
 * Nasceu na agenda da Luzinete (terapia) e foi generalizado para salões, clínicas e serviços:
 * grade semanal, bloqueios, antecedência mínima, janela de dias, duração por serviço,
 * intervalo entre atendimentos e, opcionalmente, mais de um profissional.
 * Datas "AAAA-MM-DD" e horas "HH:MM" no fuso da configuração.
 */

export type WeeklyWindow<M extends string> = {
  /** 0 = domingo … 6 = sábado */
  weekdays: readonly number[];
  start: string;
  end: string;
  modes: readonly M[];
  /** Profissionais que atendem nesta faixa. Sem a lista, todos. */
  resources?: readonly string[];
};

export type Block = { date: string; start?: string; end?: string; reason: string; resource?: string };

export type AgendaConfig<M extends string> = {
  modes: readonly M[];
  /** Duração padrão; cada serviço pode pedir outra. */
  durationMin: number;
  /** Intervalo depois de cada atendimento (limpeza, deslocamento, respiro). */
  gapMin: number;
  /** De quanto em quanto tempo um horário pode começar. Sem valor: duração + intervalo. */
  stepMin?: number;
  noticeHours: number;
  windowDays: number;
  /** Ex.: "-03:00" (Brasília, sem horário de verão). */
  utcOffset: string;
  weekly: readonly WeeklyWindow<M>[];
  blocks: readonly Block[];
  /** Profissionais. Sem a lista, a agenda tem um só (quem atende é uma pessoa). */
  resources?: readonly { id: string; name: string }[];
};

/** Atendimento já marcado. `durationMin` e `resource` são opcionais para agendas simples. */
export type Booked = { date: string; time: string; durationMin?: number; resource?: string };
export type Slots<M extends string> = Record<string, Record<M, string[]>>;
export type Availability<M extends string> = { firstDay: string; lastDay: string; slots: Slots<M> };

const HOUR = 3_600_000;
export const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const clock = (total: number) => `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;

export const startsAtIn = (utcOffset: string, date: string, time: string) => new Date(`${date}T${time}:00${utcOffset}`);

/** Aritmética de calendário sem fuso: o texto da data é tratado como UTC. */
export const utcDate = (date: string) => new Date(`${date}T00:00:00Z`);
export const addDays = (date: string, days: number) => new Date(utcDate(date).getTime() + days * 24 * HOUR).toISOString().slice(0, 10);

/** Data de hoje no fuso da configuração. */
export const todayAt = (utcOffset: string, now: Date) => {
  const sign = utcOffset.startsWith("-") ? -1 : 1;
  return new Date(now.getTime() + sign * minutes(utcOffset.slice(1)) * 60_000).toISOString().slice(0, 10);
};

const ALL = "__todos__";
const resourcesOf = <M extends string>(config: AgendaConfig<M>) => (config.resources?.length ? config.resources.map((r) => r.id) : [ALL]);

/**
 * Quem está livre para começar `time` em `date`, atendendo `durationMin`.
 * Considera grade (faixa que comporta o serviço inteiro), bloqueios e atendimentos já marcados.
 */
export function freeResources<M extends string>(config: AgendaConfig<M>, date: string, time: string, mode: M, booked: readonly Booked[], durationMin = config.durationMin) {
  const weekday = utcDate(date).getUTCDay();
  const at = minutes(time);
  const ids = resourcesOf(config);
  return ids.filter((resource) => {
    const fits = config.weekly.some((window) =>
      window.weekdays.includes(weekday) && window.modes.includes(mode) &&
      (!window.resources || resource === ALL || window.resources.includes(resource)) &&
      at >= minutes(window.start) && at + durationMin <= minutes(window.end));
    if (!fits) return false;
    const blocked = config.blocks.some((block) =>
      block.date === date && (!block.resource || block.resource === resource) &&
      at < minutes(block.end ?? "24:00") && at + durationMin > minutes(block.start ?? "00:00"));
    if (blocked) return false;
    // Um atendimento ocupa a duração dele mais o intervalo, nos dois sentidos.
    return !booked.some((item) => {
      if (item.date !== date) return false;
      if (resource !== ALL && item.resource && item.resource !== resource) return false;
      const start = minutes(item.time);
      const length = item.durationMin ?? config.durationMin;
      return at < start + length + config.gapMin && start < at + durationMin + config.gapMin;
    });
  });
}

/** Horários livres por dia e modalidade; dia sem nenhum horário não aparece. */
export function availabilityFor<M extends string>(config: AgendaConfig<M>, now: Date, booked: readonly Booked[], durationMin = config.durationMin): Availability<M> {
  const firstDay = todayAt(config.utcOffset, now);
  const lastDay = addDays(firstDay, config.windowDays);
  const earliest = now.getTime() + config.noticeHours * HOUR;
  const step = config.stepMin ?? durationMin + config.gapMin;
  const slots: Slots<M> = {};

  for (let date = firstDay; date <= lastDay; date = addDays(date, 1)) {
    const weekday = utcDate(date).getUTCDay();
    const day = Object.fromEntries(config.modes.map((mode) => [mode, new Set<string>()])) as Record<M, Set<string>>;
    for (const window of config.weekly) {
      if (!window.weekdays.includes(weekday)) continue;
      for (let at = minutes(window.start); at + durationMin <= minutes(window.end); at += step) {
        const time = clock(at);
        if (startsAtIn(config.utcOffset, date, time).getTime() < earliest) continue;
        for (const mode of window.modes) {
          if (!day[mode].has(time) && freeResources(config, date, time, mode, booked, durationMin).length) day[mode].add(time);
        }
      }
    }
    if (config.modes.some((mode) => day[mode].size)) {
      slots[date] = Object.fromEntries(config.modes.map((mode) => [mode, [...day[mode]].sort()])) as Record<M, string[]>;
    }
  }
  return { firstDay, lastDay, slots };
}

// ---------- textos e utilidades de formulário ----------

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pt-BR", { ...options, timeZone: "UTC" }).format(utcDate(date));
const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "Quinta, 3 de dezembro" */
export const longDate = (date: string) =>
  `${capitalize(format(date, { weekday: "long" }).replace("-feira", ""))}, ${format(date, { day: "numeric", month: "long" })}`;
/** "Dezembro de 2026" */
export const monthLabel = (date: string) => capitalize(format(date, { month: "long", year: "numeric" }));
export const shortDate = (date: string) => date.split("-").reverse().join("/");

export const digits = (value: string) => value.replace(/\D/g, "");

/** Máscara (00) 00000-0000. */
export function maskPhone(value: string) {
  const d = digits(value).slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  const split = d.length === 11 ? 7 : 6;
  return `(${d.slice(0, 2)}) ${d.slice(2, split)}-${d.slice(split)}`;
}

/** Texto de uma linha, sem marcação de WhatsApp: ninguém forja negrito ou linhas na mensagem. */
export const cleanLine = (value: unknown, max: number) =>
  typeof value === "string" ? value.replace(/[*_~`]/g, "").replace(/\s+/g, " ").trim().slice(0, max) : "";

export const validWhatsApp = (value: string) => /^[1-9]{2}\d{8,9}$/.test(digits(value));

/** Arquivo .ics para "Adicionar ao calendário". */
export function calendarIcs({ utcOffset, date, time, durationMin, summary, description, uid, now }: {
  utcOffset: string; date: string; time: string; durationMin: number; summary: string; description: string; uid: string; now: Date;
}) {
  const stamp = (value: Date) => value.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const start = startsAtIn(utcOffset, date, time);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//NexuSync//Agenda//PT-BR",
    "BEGIN:VEVENT",
    `UID:${stamp(start)}-${uid}@nexusync.online`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(new Date(start.getTime() + durationMin * 60_000))}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
