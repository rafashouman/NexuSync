"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Box, Check, Layers, MessageCircle, Minus, Plus, ShoppingBag, Store, Truck, X } from "lucide-react";
import { SOLUTION_PATHS } from "@/data/commercialRoutes";
import { waLink } from "@/lib/site-config";
import { useFocusTrap } from "@/components/ui/useFocusTrap";
import { addToBag, changeQty, clearBag, itemKey, setCustomer, TEXT_MAX, useBag, useHydrated } from "./cart-store";
import { bagLines, bagTotal, customerErrors, orderMessage } from "./order";
import { STORE, money, productPath, type ProductItem, type SizeType } from "./products";

type Shop = {
  add: (product: ProductItem, size: SizeType | null, color?: string) => void;
  openBag: () => void;
};

const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop fora do VortexShell");
  return shop;
}

const CURRENT_YEAR = new Date().getFullYear();

/** Moldura da loja: topo com a sacola, sacola lateral com o pedido no WhatsApp e rodapé. Vale para a vitrine e para as páginas de peça. */
export function VortexShell({ children }: { children: React.ReactNode }) {
  const [bagOpen, setBagOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const shop: Shop = {
    add(product, size, color) {
      addToBag(product, size, color ?? product.colors[0].name);
      setToast(`${product.name}${size && product.sizes ? ` (${size})` : ""} na sacola`);
      setBump((n) => n + 1);
    },
    openBag: () => setBagOpen(true),
  };

  return (
    <ShopContext.Provider value={shop}>
      <main id="conteudo" className="demo-light min-h-screen bg-[#FAF9F5] text-zinc-900 selection:bg-blue-600 selection:text-white font-sans antialiased overflow-x-hidden">
        <Header bump={bump} onBag={() => setBagOpen(true)} />
        <Toast toast={toast} onBag={() => setBagOpen(true)} />
        <FloatingWhatsApp />
        {children}
        <Footer />
        <AnimatePresence>{bagOpen && <BagDrawer onClose={() => setBagOpen(false)} />}</AnimatePresence>
      </main>
    </ShopContext.Provider>
  );
}

function Header({ bump, onBag }: { bump: number; onBag: () => void }) {
  const { items } = useBag();
  const count = items.reduce((sum, i) => sum + i.qty, 0);
  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-8 pt-4 sm:pt-6 pointer-events-none">
      <div className="max-w-7xl mx-auto bg-white/85 backdrop-blur-xl border border-zinc-200/80 rounded-full px-5 sm:px-7 py-3.5 shadow-[0_10px_40px_rgba(0,0,0,0.06)] pointer-events-auto flex items-center justify-between">
        <Link href={STORE.path} className="flex items-center gap-3 group">
          <span className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center text-white group-hover:bg-zinc-950 transition-colors">
            <Layers className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>
            <span className="text-base sm:text-lg font-black tracking-tighter text-zinc-950 block leading-none">
              VORTEX<span className="text-blue-600">{"//"}</span>ATELIER
            </span>
            <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-zinc-500">Roupas e acessórios</span>
          </span>
        </Link>

        <nav aria-label="Seções da loja" className="hidden md:flex items-center gap-1 bg-zinc-100/90 border border-zinc-200/70 rounded-full p-1">
          {[
            { label: "Coleção", href: `${STORE.path}#vitrine` },
            { label: "Guia de tamanhos", href: `${STORE.path}#fit-finder` },
            { label: "Combinações", href: `${STORE.path}#lookbook` },
            { label: "Como pedir", href: `${STORE.path}#como-pedir` },
          ].map((link) => (
            <Link key={link.label} href={link.href} className="px-4 py-1.5 rounded-full text-xs font-semibold text-zinc-600 hover:text-zinc-950 hover:bg-white transition-all">
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={onBag}
          aria-label={`Abrir sacola, ${count} ${count === 1 ? "peça" : "peças"}`}
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-zinc-950 hover:bg-blue-600 text-white transition-all"
        >
          <motion.span key={bump} animate={bump ? { scale: [1, 1.35, 1], rotate: [0, -12, 0] } : undefined} transition={{ duration: 0.5 }} className="inline-flex">
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          </motion.span>
          <span className="text-xs font-bold hidden sm:inline">Sacola</span>
          <span className="px-2 py-0.5 rounded-full bg-white/20 text-[11px] font-mono font-bold">{count}</span>
        </button>
      </div>
    </header>
  );
}

function Toast({ toast, onBag }: { toast: string | null; onBag: () => void }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-[70] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12 }}
            className="pointer-events-auto flex items-center gap-3 rounded-full border border-zinc-200 bg-zinc-950 px-5 py-3 text-xs font-bold text-white shadow-2xl"
          >
            <Check className="h-4 w-4 text-blue-400" aria-hidden="true" />
            {toast}
            <button type="button" onClick={onBag} className="rounded-full bg-white px-3 py-1 text-[11px] font-black uppercase text-zinc-950 hover:bg-blue-100">
              Ver sacola
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FloatingWhatsApp() {
  return (
    <a
      href={waLink(`Olá! Estou na demonstração da loja ${STORE.name} e quero tirar uma dúvida.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com a loja no WhatsApp (abre em nova aba)"
      className="fixed bottom-6 right-6 z-40 hidden md:flex items-center gap-3 px-5 py-3.5 rounded-full bg-zinc-950 hover:bg-blue-600 text-white shadow-[0_15px_35px_rgba(0,0,0,0.18)] transition-all duration-300 hover:scale-105"
    >
      <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
      </span>
      <MessageCircle className="w-4 h-4" aria-hidden="true" />
      <span className="text-xs font-mono font-bold uppercase tracking-wider">Fale com a loja</span>
    </a>
  );
}

/* ---------------------------------------------------------------- sacola */

type Step = "bag" | "review" | { sent: string };

const inputClass =
  "w-full px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-zinc-300 text-sm text-zinc-900 placeholder-zinc-500 focus:outline-none focus:border-blue-600 aria-[invalid=true]:border-rose-600";

function BagDrawer({ onClose }: { onClose: () => void }) {
  const trapRef = useFocusTrap<HTMLDivElement>(true, onClose);
  const { items, customer } = useBag();
  const hydrated = useHydrated();
  const [step, setStep] = useState<Step>("bag");
  const [showErrors, setShowErrors] = useState(false);
  const lines = bagLines(items);
  const total = bagTotal(lines);
  const count = lines.reduce((sum, l) => sum + l.item.qty, 0);
  const errors = customerErrors(customer);
  const message = orderMessage(lines, customer);
  const show = (key: keyof typeof errors) => (showErrors ? errors[key] : undefined);

  function review() {
    if (Object.keys(errors).length) {
      setShowErrors(true);
      const first = errors.name ? "sacola-nome" : errors.receive ? "sacola-entrega" : "sacola-endereco";
      document.getElementById(first)?.focus();
      return;
    }
    setStep("review");
  }

  function send() {
    const url = waLink(`Testei a demonstração da loja ${STORE.name}. O pedido seria:\n\n${message}`);
    window.open(url, "_blank", "noopener,noreferrer");
    clearBag();
    setStep({ sent: url });
  }

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex justify-end bg-zinc-950/50 backdrop-blur-xs">
      <motion.div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sacola-titulo"
        onClick={(e) => e.stopPropagation()}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 250 }}
        className="w-full max-w-md bg-white border-l border-zinc-200 h-full flex flex-col shadow-2xl"
      >
        <div className="p-6 border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-blue-600" aria-hidden="true" />
            <h2 id="sacola-titulo" className="text-lg font-black uppercase tracking-tight text-zinc-950">
              {step === "review" ? "Confira o pedido" : typeof step === "object" ? "Pedido pronto" : `Sua sacola (${count})`}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar sacola" className="p-2 rounded-full bg-zinc-100 text-zinc-600 hover:text-zinc-950">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {typeof step === "object" ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-4 text-center" role="status">
            <Check className="w-12 h-12 text-blue-600 mx-auto mt-8" aria-hidden="true" />
            <p className="text-base font-black uppercase text-zinc-950">O WhatsApp abriu com o pedido escrito</p>
            <p className="text-sm text-zinc-600">É só tocar em enviar. Numa loja de verdade, a conversa seria com a loja, que confirma as peças, o frete e o pagamento por lá.</p>
            <a href={step.sent} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 w-full py-4 rounded-full bg-blue-600 hover:bg-zinc-950 text-white font-black uppercase tracking-wider text-xs transition-colors">
              <MessageCircle className="w-4 h-4" aria-hidden="true" /> Abrir o WhatsApp de novo
            </a>
            <button type="button" onClick={onClose} className="text-xs font-bold text-zinc-600 underline underline-offset-4 hover:text-zinc-950">
              Voltar à loja
            </button>
          </div>
        ) : !hydrated ? (
          <p className="p-6 text-sm text-zinc-600">Abrindo a sacola…</p>
        ) : lines.length === 0 ? (
          <div className="flex-1 text-center py-16 px-6">
            <Box className="w-12 h-12 text-zinc-300 mx-auto mb-3" aria-hidden="true" />
            <p className="text-sm font-bold text-zinc-600">Sua sacola está vazia</p>
            <p className="text-xs text-zinc-500 mt-1">Escolha cor e tamanho nas peças e monte o pedido aqui.</p>
            <Link href={`${STORE.path}#vitrine`} onClick={onClose} className="inline-flex mt-6 px-6 py-3 rounded-full bg-zinc-950 hover:bg-blue-600 text-white text-xs font-black uppercase tracking-wider">
              Ver a coleção
            </Link>
          </div>
        ) : step === "review" ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <p className="text-[11px] font-mono uppercase text-blue-700 font-bold">A mensagem que chega no WhatsApp da loja</p>
            <div className="rounded-2xl bg-[#E9F2EC] p-4">
              <p className="whitespace-pre-line rounded-2xl rounded-tr-sm bg-[#D9FDD3] p-3.5 text-sm leading-relaxed text-zinc-900 shadow-sm ml-6">{message}</p>
            </div>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Numa loja de verdade, o botão abre a conversa com a loja e a mensagem pronta. Aqui é uma demonstração, então o teste vai para a NexuSync.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            <ul className="space-y-3" aria-label="Peças na sacola">
              {lines.map(({ product, item }) => {
                const key = itemKey(item);
                return (
                  <li key={key} className="p-3.5 rounded-2xl bg-[#FAF9F5] border border-zinc-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-14 h-16 rounded-xl overflow-hidden shrink-0 border border-zinc-200 bg-white">
                        <Image src={product.image} alt="" fill unoptimized className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-zinc-950 uppercase">
                          <Link href={productPath(product.slug)} onClick={onClose} className="hover:text-blue-700">{product.name}</Link>
                        </h3>
                        <span className="text-[11px] font-mono text-blue-700 font-semibold block">
                          {item.size ? `Tam. ${item.size}` : "Tamanho único"} • {item.color}
                        </span>
                        <span className="text-xs font-black text-zinc-900 block mt-1">{money(product.price * item.qty)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-white border border-zinc-200 rounded-full px-2.5 py-1 shrink-0">
                      <button type="button" onClick={() => changeQty(key, -1)} aria-label={`${item.qty === 1 ? "Tirar" : "Diminuir quantidade de"} ${product.name} ${item.size ?? ""} ${item.color}`} className="p-1 text-zinc-600 hover:text-zinc-950">
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="text-xs font-mono font-bold w-4 text-center text-zinc-950" aria-label={`${item.qty} unidades`}>{item.qty}</span>
                      <button type="button" onClick={() => changeQty(key, 1)} aria-label={`Aumentar quantidade de ${product.name} ${item.size ?? ""} ${item.color}`} className="p-1 text-zinc-600 hover:text-zinc-950">
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="pt-5 border-t border-zinc-200 space-y-3">
              <p className="text-[11px] font-mono uppercase text-blue-700 font-bold">Para a loja separar o pedido</p>
              <div>
                <label htmlFor="sacola-nome" className="block text-xs font-bold text-zinc-700 mb-1">Seu nome</label>
                <input id="sacola-nome" autoComplete="name" maxLength={TEXT_MAX} value={customer.name} onChange={(e) => setCustomer({ name: e.target.value })} aria-invalid={Boolean(show("name"))} aria-describedby={show("name") ? "erro-sacola-nome" : undefined} className={inputClass} />
                {show("name") && <p id="erro-sacola-nome" className="mt-1 text-xs font-semibold text-rose-700">{errors.name}</p>}
              </div>

              <fieldset aria-describedby={show("receive") ? "erro-sacola-entrega" : undefined}>
                <legend className="text-xs font-bold text-zinc-700 mb-1">Como quer receber?</legend>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ["entrega", "Entrega", Truck],
                    ["retirada", "Retirar na loja", Store],
                  ] as const).map(([value, label, Icon]) => (
                    <label key={value} className="flex items-center gap-2 p-3 rounded-xl border border-zinc-300 bg-[#FAF9F5] text-xs font-bold text-zinc-700 cursor-pointer has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:checked]:text-blue-800 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-600">
                      <input id={value === "entrega" ? "sacola-entrega" : undefined} type="radio" name="sacola-receber" className="sr-only" checked={customer.receive === value} onChange={() => setCustomer({ receive: value })} />
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {label}
                    </label>
                  ))}
                </div>
                {show("receive") && <p id="erro-sacola-entrega" className="mt-1 text-xs font-semibold text-rose-700">{errors.receive}</p>}
              </fieldset>

              {customer.receive === "entrega" && (
                <>
                  <div>
                    <label htmlFor="sacola-endereco" className="block text-xs font-bold text-zinc-700 mb-1">Rua, número e bairro</label>
                    <input id="sacola-endereco" autoComplete="street-address" maxLength={TEXT_MAX} value={customer.address} onChange={(e) => setCustomer({ address: e.target.value })} aria-invalid={Boolean(show("address"))} aria-describedby={show("address") ? "erro-sacola-endereco" : undefined} className={inputClass} />
                    {show("address") && <p id="erro-sacola-endereco" className="mt-1 text-xs font-semibold text-rose-700">{errors.address}</p>}
                  </div>
                  <div>
                    <label htmlFor="sacola-cep" className="block text-xs font-bold text-zinc-700 mb-1">CEP (opcional, ajuda no frete)</label>
                    <input id="sacola-cep" inputMode="numeric" autoComplete="postal-code" maxLength={10} placeholder="00000-000" value={customer.zip} onChange={(e) => setCustomer({ zip: e.target.value })} className={inputClass} />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="sacola-obs" className="block text-xs font-bold text-zinc-700 mb-1">Observação (opcional)</label>
                <input id="sacola-obs" maxLength={TEXT_MAX} placeholder="Ex.: é para presente" value={customer.note} onChange={(e) => setCustomer({ note: e.target.value })} className={inputClass} />
              </div>
            </div>
          </div>
        )}

        {hydrated && lines.length > 0 && typeof step !== "object" && (
          <div className="p-6 border-t border-zinc-200 bg-[#FAF9F5] space-y-3">
            <div className="flex justify-between text-base font-black text-zinc-950">
              <span>Total das peças</span>
              <span className="text-blue-700">{money(total)}</span>
            </div>
            <p className="text-xs text-zinc-600">Frete e forma de pagamento a loja combina com você no WhatsApp.</p>
            {step === "review" ? (
              <>
                <button type="button" onClick={send} className="w-full py-4 rounded-full bg-blue-600 hover:bg-zinc-950 text-white font-black uppercase tracking-wider text-xs flex items-center justify-center gap-2 shadow-lg transition-colors">
                  <MessageCircle className="w-4 h-4" aria-hidden="true" /> Enviar este teste para a NexuSync
                  <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
                </button>
                <button type="button" onClick={() => setStep("bag")} className="w-full text-xs font-bold text-zinc-600 underline underline-offset-4 hover:text-zinc-950">
                  Mudar o pedido
                </button>
              </>
            ) : (
              <button type="button" onClick={review} className="w-full py-4 rounded-full bg-blue-600 hover:bg-zinc-950 text-white font-black uppercase tracking-wider text-xs flex items-center justify-center gap-2 shadow-lg transition-colors">
                <MessageCircle className="w-4 h-4" aria-hidden="true" /> Fazer pedido pelo WhatsApp
              </button>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}

/* ---------------------------------------------------------------- rodapé */

function Footer() {
  return (
    <footer className="bg-[#F2F0E8] border-t border-zinc-200 pt-16 pb-24 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-10 border-b border-zinc-300/80">
          <div>
            <p className="text-xl font-black tracking-tighter text-zinc-950">
              VORTEX<span className="text-blue-600">{"//"}</span>ATELIER
            </p>
            <p className="text-xs text-zinc-600 mt-1 max-w-sm">
              Roupas confortáveis e acessórios para o dia a dia. Escolha as peças e mande o pedido pronto no nosso WhatsApp.
            </p>
          </div>
          <nav aria-label="Rodapé" className="flex flex-wrap gap-6 text-xs font-mono font-bold uppercase text-zinc-600">
            <Link href={`${STORE.path}#vitrine`} className="hover:text-blue-700 transition-colors">Coleção</Link>
            <Link href={`${STORE.path}#fit-finder`} className="hover:text-blue-700 transition-colors">Guia de tamanhos</Link>
            <Link href={`${STORE.path}#como-pedir`} className="hover:text-blue-700 transition-colors">Como pedir</Link>
            <Link href={`${STORE.path}/painel`} className="hover:text-blue-700 transition-colors">Painel da loja</Link>
          </nav>
        </div>

        <div className="mt-8 rounded-3xl bg-zinc-950 text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <p className="text-sm text-zinc-300 max-w-2xl leading-relaxed">
            <strong className="text-white">Esta loja é uma demonstração da NexuSync:</strong> coleção com foto, página para cada peça com cor e tamanho, sacola e o pedido pronto no WhatsApp. Produtos e preços são ilustrativos. Fotos: Unsplash.
          </p>
          <Link href={SOLUTION_PATHS["loja-virtual"]} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3.5 text-xs font-black uppercase tracking-wider text-zinc-950 hover:bg-blue-100">
            Quero uma loja assim
          </Link>
        </div>

        <p className="pt-8 text-[11px] font-mono text-zinc-600 uppercase">
          © {CURRENT_YEAR} Vortex Atelier · Pagamento e entrega combinados pelo WhatsApp
        </p>
      </div>
    </footer>
  );
}
