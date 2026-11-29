"use server";

import { headers } from "next/headers";
import { availabilityFor, freeResources, minutes, startsAtIn, type Availability, type Booked } from "@/components/agenda/engine";
import { ANY, getService, parseSalonBooking, SALON, SALON_AGENDA, type SalonMode } from "@/components/agenda/salon-demo";
import { getDb } from "@/lib/mongodb";

/** Agenda da demonstração Chronos. Um documento por atendimento; o motor confere grade, bloqueios e sobreposição. */
const COLLECTION = "salao_agendamentos";
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const DAY_IN_MS = 24 * 60 * 60 * 1000;
const attempts = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  attempts.set(ip, recent);
  if (attempts.size > 5000) attempts.clear();
  return recent.length > RATE_LIMIT;
}

/** Atendimentos futuros, só com dia, hora, duração e profissional: nenhum nome sai daqui. */
async function booked(now: Date): Promise<Booked[]> {
  const db = await getDb();
  return db.collection(COLLECTION)
    .find<Booked>({ active: true, endsAt: { $gt: now } }, { projection: { _id: 0, date: 1, time: 1, durationMin: 1, resource: 1 } })
    .toArray();
}

export type SalonSlots = { availability: Availability<SalonMode>; booked: Booked[] };

/** Horários livres para o serviço e o profissional escolhidos, ou `null` se a agenda não respondeu. */
export async function getSalonSlots(serviceId: string, resource: string): Promise<SalonSlots | null> {
  const service = getService(serviceId);
  if (!service) return null;
  try {
    const now = new Date();
    const taken = await booked(now);
    const config = resource === ANY ? SALON_AGENDA : { ...SALON_AGENDA, resources: SALON_AGENDA.resources!.filter((r) => r.id === resource) };
    if (!config.resources?.length) return null;
    return { availability: availabilityFor(config, now, taken, service.minutes), booked: taken };
  } catch (error) {
    console.error("Could not read the salon schedule.", error);
    return null;
  }
}

export type SalonBookingResult =
  | { status: "ok"; resource: string }
  | { status: "campo"; error: string }
  | { status: "tomado" | "limite" | "erro" | "invalido" };

export async function bookSalon(input: { requestId: string; website: string; booking: unknown }): Promise<SalonBookingResult> {
  if (!input || typeof input !== "object") return { status: "invalido" };
  if (typeof input.website === "string" && input.website.length > 0) return { status: "invalido" };
  if (typeof input.requestId !== "string" || !/^[a-z0-9-]{10,64}$/.test(input.requestId)) return { status: "invalido" };
  const parsed = parseSalonBooking(input.booking);
  if (!parsed) return { status: "invalido" };
  if (parsed.error) return { status: "campo", error: parsed.error };
  const { data } = parsed;
  const service = getService(data.service)!;

  const requestHeaders = await headers();
  const ip = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "unknown";
  if (rateLimited(ip)) return { status: "limite" };

  try {
    const db = await getDb();
    const bookings = db.collection(COLLECTION);
    const mine = await bookings.findOne({ requestId: input.requestId });
    if (mine) return { status: "ok", resource: String(mine.resource) };

    const now = new Date();
    const start = startsAtIn(SALON_AGENDA.utcOffset, data.date, data.time);
    if (start.getTime() < now.getTime() + SALON_AGENDA.noticeHours * 3_600_000) return { status: "tomado" };
    const taken = await booked(now);
    const free = freeResources(SALON_AGENDA, data.date, data.time, "salao", taken, service.minutes);
    const resource = data.resource === ANY ? free[0] : free.find((id) => id === data.resource);
    if (!resource) return { status: "tomado" };

    const doc = {
      requestId: input.requestId,
      service: service.id, serviceName: service.name, durationMin: service.minutes,
      resource, date: data.date, time: data.time, name: data.name,
      startsAt: start, endsAt: new Date(start.getTime() + service.minutes * 60_000),
      active: true, createdAt: now,
      deleteAfter: new Date(start.getTime() + SALON.retentionDays * DAY_IN_MS),
    };
    const { insertedId } = await bookings.insertOne(doc);
    // Duas pessoas no mesmo instante: quem gravou primeiro (ObjectId menor) fica com o horário; a outra recebe "tomado".
    const rivals = await bookings.find({ _id: { $ne: insertedId }, active: true, resource, date: doc.date }).toArray();
    const at = minutes(doc.time);
    const clash = rivals.some((rival) => {
      const other = minutes(String(rival.time));
      const overlaps = at < other + Number(rival.durationMin) + SALON_AGENDA.gapMin && other < at + doc.durationMin + SALON_AGENDA.gapMin;
      return overlaps && rival._id.toString() < insertedId.toString();
    });
    if (clash) {
      await bookings.deleteOne({ _id: insertedId });
      return { status: "tomado" };
    }
    return { status: "ok", resource };
  } catch (error) {
    console.error("Could not save the salon booking.", error);
    return { status: "erro" };
  }
}
