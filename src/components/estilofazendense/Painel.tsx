"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ExternalLink, LogOut, MapPin, MessageCircle, RefreshCw, Search, Store, Trash2, Truck } from "lucide-react";
import {
  deleteEstiloOrder, listEstiloOrders, loginEstilo, logoutEstilo, setEstiloOrderStatus, setEstiloPanelNote,
  type PanelOrder, type PanelResult,
} from "@/app/actions/estiloPainel";
import { BrandMark } from "./EstiloShell";
import { STORE, money } from "./catalog";
import { estiloDisplay, estiloText } from "./fonts";
import { NOTE_PANEL_MAX, isOpen, nextStep, statusHint, statusLabel, type OrderStatus } from "./order-status";
import { ProdutosAdmin } from "./ProdutosAdmin";
import { panelButton, panelInput, panelPrimary } from "./panel-ui";
import s from "./estilo.module.css";

const REFRESH_MS = 20_000;
const TIME_ZONE = "America/Sao_Paulo";

const FILTERS = [
  { id: "abertos", label: "Em aberto", match: (status: OrderStatus) => isOpen(status), empty: "Nenhum pedido em aberto." },
  { id: "novo", label: "Novos", match: (status: OrderStatus) => status === "novo", empty: "Nenhum pedido novo." },
  { id: "pendencia", label: "Com pendência", match: (status: OrderStatus) => status === "pendencia", empty: "Nenhum pedido com pendência." },
  { id: "entregue", label: "Entregues", match: (status: OrderStatus) => status === "entregue", empty: "Nenhum pedido entregue ainda." },
  { id: "cancelado", label: "Cancelados", match: (status: OrderStatus) => status === "cancelado", empty: "Nenhum pedido cancelado." },
  { id: "todos", label: "Todos", match: () => true, empty: "Nenhum pedido registrado ainda." },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];
type Tab = "pedidos" | "produtos";

const STATUS_COLORS: Record<OrderStatus, string> = {
  novo: "bg-[#B3141A] text-white",
  confirmado: "bg-[#1E1C1A] text-white",
  pendencia: "bg-[#F2B705] text-[#1E1C1A]",
  entrega: "bg-[#1E5A8C] text-white",
  entregue: "bg-[#1E6B34] text-white",
  cancelado: "bg-[#D9D2C5] text-[#3A352F]",
};

const when = (time: number) =>
  new Date(time).toLocaleString("pt-BR", { timeZone: TIME_ZONE, day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

const phoneLabel = (digits: string) =>
  digits.length >= 10 ? `(${digits.slice(0, 2)}) ${digits.slice(2, -4)}-${digits.slice(-4)}` : digits;

export function Painel() {
  const [auth, setAuth] = useState<"checking" | "login" | "in">("checking");
  const [tab, setTab] = useState<Tab>("pedidos");
  const [orders, setOrders] = useState<PanelOrder[]>([]);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await listEstiloOrders();
      if (list === null) setAuth("login");
      else {
        setOrders(list);
        setAuth("in");
        setLoadError("");
      }
    } catch {
      setLoadError("Não conseguimos falar com o banco de dados agora. Tente de novo em instantes.");
      setAuth((current) => (current === "checking" ? "in" : current));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Primeira leitura: descobre se já há sessão.
    const first = window.setTimeout(load, 0);
    return () => window.clearTimeout(first);
  }, [load]);

  useEffect(() => {
    if (auth !== "in" || tab !== "pedidos") return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [auth, tab, load]);

  /** Resultado de uma ação: sessão vencida volta ao login; o resto recarrega a lista. */
  const after = useCallback(
    async (result: PanelResult) => {
      if (result === "expirou") setAuth("login");
      else await load();
    },
    [load],
  );

  const newCount = orders.filter((o) => o.status === "novo").length;

  return (
    <main id="conteudo" className={`demo-light ${s.root} ${estiloDisplay.variable} ${estiloText.variable} min-h-screen antialiased`}>
      <header className="bg-[#1E1C1A] text-[#F5F0E6]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandMark className="h-8 w-12" />
            <div className="leading-none">
              <p className={`${s.display} text-xl font-extrabold uppercase`}>Estilo <span className="text-[#F2B705]">Fazendense</span></p>
              <p className="text-xs text-[#D9D2C5] mt-1">Painel da loja</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href={STORE.path} target="_blank" className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-[#F5F0E6] hover:text-[#F2B705]">
              Ver a loja <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" /><span className="sr-only"> (abre em nova aba)</span>
            </Link>
            {auth === "in" && (
              <button
                type="button"
                onClick={async () => {
                  await logoutEstilo();
                  setOrders([]);
                  setAuth("login");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-bold border-2 border-[#F5F0E6]/40 hover:border-[#F2B705]"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" /> Sair
              </button>
            )}
          </div>
        </div>
        {auth === "in" && (
          <nav aria-label="Áreas do painel" className="max-w-6xl mx-auto px-4 sm:px-6 flex gap-1">
            {([["pedidos", `Pedidos${newCount ? ` (${newCount} novo${newCount > 1 ? "s" : ""})` : ""}`], ["produtos", "Produtos"]] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-current={tab === id ? "page" : undefined}
                onClick={() => setTab(id)}
                className="px-4 py-2.5 text-sm font-extrabold text-[#D9D2C5] hover:text-white aria-[current=page]:bg-[#F5F0E6] aria-[current=page]:text-[#1E1C1A]"
              >
                {label}
              </button>
            ))}
          </nav>
        )}
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {auth === "checking" && <p className="text-[#5B544B]">Abrindo o painel…</p>}
        {auth === "login" && <Login onDone={load} />}
        {auth === "in" && tab === "pedidos" && (
          <Orders orders={orders} loading={loading} error={loadError} onReload={load} onResult={after} />
        )}
        {auth === "in" && tab === "produtos" && <ProdutosAdmin onExpired={() => setAuth("login")} />}
      </div>
    </main>
  );
}

function Login({ onDone }: { onDone: () => Promise<void> }) {
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await loginEstilo(user, password);
      if (result.ok) await onDone();
      else setError(result.error ?? "Não deu para entrar.");
    } catch {
      setError("Sem conexão com o servidor. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="max-w-sm mx-auto mt-8 bg-white border-2 border-[#1E1C1A] p-6 space-y-4">
      <h1 className={`${s.display} text-3xl font-extrabold uppercase`}>Entrar no painel</h1>
      <div>
        <label htmlFor="painel-usuario" className="block text-sm font-bold mb-1">Login</label>
        <input id="painel-usuario" autoComplete="username" value={user} onChange={(e) => setUser(e.target.value)} className={panelInput} required />
      </div>
      <div>
        <label htmlFor="painel-senha" className="block text-sm font-bold mb-1">Senha</label>
        <input id="painel-senha" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={panelInput} required />
      </div>
      {error && <p role="alert" className="text-sm font-bold text-[#B3141A]">{error}</p>}
      <button type="submit" disabled={busy} className={`${panelPrimary} w-full py-3`}>{busy ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}

function Orders({
  orders, loading, error, onReload, onResult,
}: {
  orders: PanelOrder[];
  loading: boolean;
  error: string;
  onReload: () => Promise<void>;
  onResult: (result: PanelResult) => Promise<void>;
}) {
  const [filter, setFilter] = useState<FilterId>("abertos");
  const [query, setQuery] = useState("");
  const active = FILTERS.find((f) => f.id === filter) ?? FILTERS[0];
  const q = query.trim().toLowerCase();
  const digits = q.replace(/\D/g, "");
  const shown = orders.filter(
    (o) =>
      active.match(o.status) &&
      (!q || o.code.toLowerCase().includes(q) || o.customer.name.toLowerCase().includes(q) || (digits.length >= 3 && o.customer.phone.includes(digits))),
  );

  return (
    <section aria-labelledby="pedidos-titulo">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="pedidos-titulo" className={`${s.display} text-4xl font-extrabold uppercase leading-none`}>Pedidos</h1>
          <p className="mt-1 text-sm text-[#5B544B]">
            Cada pedido do carrinho fica aqui, com o mesmo número que chega no WhatsApp. Ficam guardados por {STORE.retentionDays} dias.
          </p>
        </div>
        <button type="button" onClick={() => void onReload()} disabled={loading} className={panelButton}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" /> Atualizar
        </button>
      </div>

      <div className="mt-6 flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div role="group" aria-label="Filtrar pedidos" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const count = orders.filter((o) => f.match(o.status)).length;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className="px-3 py-1.5 text-sm font-bold border-2 border-[#1E1C1A] hover:bg-[#EBE3D3] aria-pressed:bg-[#1E1C1A] aria-pressed:text-white"
              >
                {f.label} <span className="opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
        <label className="relative md:w-72">
          <span className="sr-only">Buscar por número, nome ou telefone</span>
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#5B544B]" aria-hidden="true" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Número, nome ou telefone" className={`${panelInput} pl-9`} />
        </label>
      </div>

      {error && <p role="alert" className="mt-4 p-3 bg-[#F2B705] font-bold text-sm">{error}</p>}

      {shown.length === 0 ? (
        <p className="mt-8 p-6 bg-white border-2 border-[#1E1C1A]/20 text-[#5B544B]">{q ? "Nenhum pedido encontrado." : active.empty}</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {shown.map((order) => (
            <li key={order.id}>
              <OrderCard order={order} onResult={onResult} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function OrderCard({ order, onResult }: { order: PanelOrder; onResult: (result: PanelResult) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(order.panelNote);
  const [noteState, setNoteState] = useState<"" | "salvando" | "salvo" | "erro">("");
  const step = nextStep(order.status, order.mode);
  const greeting = `Olá, ${order.customer.name.split(" ")[0]}! Aqui é da ${STORE.name}, sobre o seu pedido ${order.code}.`;

  async function run(action: () => Promise<PanelResult>) {
    setBusy(true);
    try {
      await onResult(await action());
    } catch {
      alert("Não deu para salvar agora. Confira a conexão e tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  async function saveNote() {
    if (note.trim() === order.panelNote.trim()) return;
    setNoteState("salvando");
    try {
      const result = await setEstiloPanelNote(order.id, note);
      if (result === "expirou") await onResult(result);
      setNoteState(result === "ok" ? "salvo" : "erro");
    } catch {
      setNoteState("erro");
    }
  }

  return (
    <article className={`bg-white border-2 ${order.status === "novo" ? "border-[#B3141A]" : "border-[#1E1C1A]/25"}`} aria-labelledby={`pedido-${order.id}`}>
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b-2 border-[#1E1C1A]/10">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id={`pedido-${order.id}`} className={`${s.display} text-2xl font-extrabold`}>{order.code}</h2>
          <span className={`px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide ${STATUS_COLORS[order.status]}`}>{statusLabel(order.status, order.mode)}</span>
          <span className="text-sm text-[#5B544B]">{when(order.createdAt)}</span>
        </div>
        <p className="text-xs text-[#5B544B]">{statusHint(order.status, order.mode)}</p>
      </header>

      <div className="grid md:grid-cols-[1fr_1.2fr] gap-5 p-4">
        <div className="space-y-2 text-sm">
          <p className="text-base font-bold">{order.customer.name}</p>
          <a
            href={`https://wa.me/55${order.customer.phone}?text=${encodeURIComponent(greeting)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-bold text-[#1E6B34] underline underline-offset-4"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" /> {phoneLabel(order.customer.phone)}<span className="sr-only"> no WhatsApp (abre em nova aba)</span>
          </a>
          <p className="flex items-start gap-1.5">
            {order.mode === "entrega" ? <Truck className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /> : <Store className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />}
            {order.mode === "entrega" ? (
              <span>
                Entrega: {order.address}{" "}
                {order.address && (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-bold underline underline-offset-4">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" /> mapa<span className="sr-only"> (abre em nova aba)</span>
                  </a>
                )}
              </span>
            ) : (
              <span>Retira na loja</span>
            )}
          </p>
          {order.note && <p className="p-2 bg-[#F5F0E6]"><strong>Cliente escreveu:</strong> {order.note}</p>}
        </div>

        <div>
          <ul className="divide-y divide-[#1E1C1A]/10 text-sm border-y border-[#1E1C1A]/10">
            {order.items.map((item, i) => (
              <li key={i} className="flex justify-between gap-3 py-2">
                <span>
                  <strong>{item.qty}x</strong>{" "}
                  <Link href={`${STORE.path}/${item.slug}`} target="_blank" className="underline underline-offset-2 hover:text-[#B3141A]">{item.name}</Link>
                  <span className="block text-xs text-[#5B544B]">Cor: {item.color}</span>
                </span>
                <span className="font-bold shrink-0">{item.price === null ? "a confirmar" : money(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex justify-between font-extrabold">
            <span>Total</span>
            <span>{money(order.total)}{order.unpriced ? " + a confirmar" : ""}</span>
          </p>
        </div>
      </div>

      <div className="px-4 pb-4 space-y-3">
        <div>
          <label htmlFor={`nota-${order.id}`} className="block text-xs font-bold uppercase tracking-wider text-[#5B544B] mb-1">
            Anotação da loja (o cliente não vê)
          </label>
          <textarea
            id={`nota-${order.id}`}
            rows={2}
            maxLength={NOTE_PANEL_MAX}
            value={note}
            onChange={(e) => {
              setNote(e.target.value);
              setNoteState("");
            }}
            onBlur={saveNote}
            placeholder="Ex.: entrega sábado de manhã; sinal pago no Pix"
            className={panelInput}
          />
          <p className="min-h-4 text-xs text-[#5B544B]" role="status">
            {noteState === "salvando" && "Salvando…"}
            {noteState === "salvo" && "Anotação salva."}
            {noteState === "erro" && "Não deu para salvar a anotação."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {step && (
            <button type="button" disabled={busy} onClick={() => run(() => setEstiloOrderStatus(order.id, step.to))} className={panelPrimary}>
              {step.label}
            </button>
          )}
          {isOpen(order.status) && order.status !== "pendencia" && (
            <button type="button" disabled={busy} onClick={() => run(() => setEstiloOrderStatus(order.id, "pendencia"))} className={panelButton}>
              Marcar pendência
            </button>
          )}
          {isOpen(order.status) ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => confirm(`Cancelar o pedido ${order.code}?`) && run(() => setEstiloOrderStatus(order.id, "cancelado"))}
              className={panelButton}
            >
              Cancelar pedido
            </button>
          ) : (
            <button type="button" disabled={busy} onClick={() => run(() => setEstiloOrderStatus(order.id, "confirmado"))} className={panelButton}>
              Reabrir
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => confirm(`Apagar o pedido ${order.code} de vez? Não dá para desfazer.`) && run(() => deleteEstiloOrder(order.id))}
            className={`${panelButton} ml-auto border-[#B3141A]/40 text-[#B3141A]`}
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" /> Apagar
          </button>
        </div>

        {order.history.length > 1 && (
          <details className="text-xs text-[#5B544B]">
            <summary className="cursor-pointer font-bold">Histórico</summary>
            <ol className="mt-1 space-y-0.5">
              {order.history.map((h, i) => (
                <li key={i}>{when(h.at)}: {statusLabel(h.status, order.mode)}</li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </article>
  );
}
