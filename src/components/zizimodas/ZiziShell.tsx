"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Info, MessageCircle, Minus, Plus, ShoppingBag, Store, Truck, X } from "lucide-react";
import { sendZiziOrder } from "@/app/actions/ziziPedidos";
import { SOLUTION_PATHS } from "@/data/commercialRoutes";
import { useFocusTrap } from "@/components/ui/useFocusTrap";
import { addToCart, changeQty, clearCart, setCustomer, useCart, useHydrated } from "./cart-store";
import {
  IS_DEMO, ONE_SIZE, PHONE_MAX, STORE, TEXT_MAX,
  categoryPath, isVector, money, photosFor, productPath, storeWhatsApp, type Product,
} from "./catalog";
import { useCatalog, useCategories } from "./catalog-context";
import { ziziDisplay, ziziText } from "./fonts";
import { cartLines, cartTotal, customerErrors, itemKey, orderMessage } from "./order";
import s from "./zizi.module.css";

type Shop = { add: (product: Product, color: string, size: string) => void; openCart: () => void };

const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop fora do ZiziShell");
  return shop;
}

const CURRENT_YEAR = new Date().getFullYear();

/** Moldura da loja: topo com categorias e sacola, sacola lateral com o pedido no WhatsApp e rodapé. */
export function ZiziShell({ children }: { children: React.ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(id);
  }, [toast]);

  const shop: Shop = {
    add(product, color, size) {
      addToCart(product, color, size);
      setToast(`${product.name} · ${color.toLowerCase()} · ${size === ONE_SIZE ? "único" : size} na sacola`);
      setBump((n) => n + 1);
    },
    openCart: () => setCartOpen(true),
  };

  return (
    <ShopContext.Provider value={shop}>
      <main id="conteudo" className={`demo-light ${s.root} ${ziziDisplay.variable} ${ziziText.variable} min-h-screen antialiased overflow-x-hidden selection:bg-[#E8A3A8] selection:text-[#2A1A1F]`}>
        <Header bump={bump} onCart={() => setCartOpen(true)} />
        <Toast toast={toast} onCart={() => setCartOpen(true)} />
        {children}
        <Footer />
        <AnimatePresence>{cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}</AnimatePresence>
      </main>
    </ShopContext.Provider>
  );
}

/** O selo da loja: círculo rosa com "Zizi" em letra de revista, "MODAS" embaixo e o anel de bolinhas, como no perfil dela. */
export function ZiziMark({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="49" fill="#E8A3A8" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="0.1 4.4" strokeLinecap="round" />
      <text x="50" y="55" textAnchor="middle" fill="#fff" fontSize="30" fontStyle="italic" fontWeight="700" style={{ fontFamily: "var(--font-zizi-display), Georgia, serif" }}>
        Zizi
      </text>
      <text x="50" y="72" textAnchor="middle" fill="#fff" fontSize="9" letterSpacing="3" fontWeight="600" style={{ fontFamily: "var(--font-zizi-text), sans-serif" }}>
        MODAS
      </text>
    </svg>
  );
}

function Header({ bump, onCart }: { bump: number; onCart: () => void }) {
  const { items } = useCart();
  const hydrated = useHydrated();
  const count = hydrated ? items.reduce((sum, i) => sum + i.qty, 0) : 0;
  const categories = useCategories();
  return (
    <header className="sticky top-0 z-40 bg-[#FBF1EF]/95 backdrop-blur border-b border-[#2A1A1F]/10">
      {IS_DEMO && (
        <div className="bg-[#2A1A1F] text-[#FBF1EF] text-xs">
          <p className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-[#E8A3A8] shrink-0" aria-hidden="true" />
            Demonstração: peças, fotos e preços de teste. O pedido de teste vai para a NexuSync.
          </p>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[4.5rem] flex items-center justify-between gap-4">
        <Link href={STORE.path} className="flex items-center gap-3 text-[#2A1A1F]">
          <ZiziMark />
          <span className="leading-none">
            <span className={`${s.display} block text-2xl font-bold italic`}>Zizi Modas</span>
            <span className={`${s.label} block text-[#6B5257] mt-1`}>e Presentes</span>
          </span>
        </Link>

        <button
          type="button"
          onClick={onCart}
          aria-label={`Abrir sacola, ${count} ${count === 1 ? "peça" : "peças"}`}
          className="inline-flex items-center gap-2 rounded-full bg-[#8C2A3C] text-white pl-4 pr-1.5 py-1.5 hover:bg-[#6C1F2E] transition-colors"
        >
          <motion.span key={bump} animate={bump ? { rotate: [0, -12, 9, 0] } : undefined} transition={{ duration: 0.5 }} className="inline-flex">
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          </motion.span>
          <span className="text-sm font-semibold hidden sm:inline">Sacola</span>
          <span className="min-w-7 h-7 px-1.5 grid place-items-center rounded-full bg-[#FBF1EF] text-[#2A1A1F] text-sm font-semibold">{count}</span>
        </button>
      </div>
      <nav aria-label="Categorias" className="border-t border-[#2A1A1F]/10">
        <ul className={`${s.scrollRow} max-w-7xl mx-auto px-4 sm:px-6 flex gap-6 overflow-x-auto text-sm whitespace-nowrap`}>
          <li>
            <Link href={`${STORE.path}#vitrine`} className="block py-2.5 font-semibold hover:text-[#8C2A3C]">Novidades</Link>
          </li>
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={categoryPath(c.slug)} className="block py-2.5 hover:text-[#8C2A3C]">{c.label}</Link>
            </li>
          ))}
          <li>
            <Link href={`${STORE.path}#meu-tamanho`} className="block py-2.5 hover:text-[#8C2A3C]">Meu tamanho</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}

function Toast({ toast, onCart }: { toast: string | null; onCart: () => void }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center px-4">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-auto flex items-center gap-3 rounded-full bg-[#2A1A1F] pl-4 pr-1.5 py-1.5 text-sm font-medium text-white shadow-2xl"
          >
            <Check className="h-4 w-4 text-[#E8A3A8] shrink-0" aria-hidden="true" />
            <span>{toast}</span>
            <button type="button" onClick={onCart} className="shrink-0 rounded-full px-4 py-2 bg-[#E8A3A8] text-[#2A1A1F] font-semibold hover:bg-white">
              Ver sacola
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------------------------------------------------------- sacola */

type Step = "cart" | "review" | { sent: string; code?: string; error?: string };

const inputClass =
  "w-full px-3.5 py-2.5 bg-white rounded-lg border border-[#2A1A1F]/25 text-sm text-[#2A1A1F] placeholder-[#6B5257] focus:outline-none focus:border-[#2A1A1F] aria-[invalid=true]:border-2 aria-[invalid=true]:border-[#8C2A3C]";

const primaryButton =
  "w-full inline-flex items-center justify-between rounded-full bg-[#8C2A3C] hover:bg-[#6C1F2E] text-white font-semibold text-sm pl-6 pr-1.5 py-1.5 transition-colors";

const arrowDot = "w-10 h-10 grid place-items-center rounded-full bg-white/15";

function CartDrawer({ onClose }: { onClose: () => void }) {
  const trapRef = useFocusTrap<HTMLDivElement>(true, onClose);
  const { items, customer } = useCart();
  const hydrated = useHydrated();
  const catalog = useCatalog();
  const [step, setStep] = useState<Step>("cart");
  const [showErrors, setShowErrors] = useState(false);
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  const [website, setWebsite] = useState("");
  // Mesmo id enquanto o pedido não muda: tocar duas vezes não grava dois pedidos.
  const attempt = useRef<{ id: string; key: string } | null>(null);
  const lines = cartLines(items, catalog);
  const { total, unpriced } = cartTotal(lines);
  const count = lines.reduce((sum, l) => sum + l.item.qty, 0);
  const errors = customerErrors(customer);
  const message = orderMessage(lines, customer);
  const show = (key: keyof typeof errors) => (showErrors ? errors[key] : undefined);

  function review() {
    if (Object.keys(errors).length) {
      setShowErrors(true);
      const first = errors.name ? "sacola-nome" : errors.phone ? "sacola-fone" : errors.receive ? "sacola-entrega" : "sacola-endereco";
      document.getElementById(first)?.focus();
      return;
    }
    setStep("review");
  }

  async function send() {
    if (sending) return;
    const payload = lines.map(({ item }) => ({ slug: item.slug, color: item.color, size: item.size, qty: item.qty }));
    const key = JSON.stringify([payload, customer]);
    if (attempt.current?.key !== key) attempt.current = { id: crypto.randomUUID(), key };
    // A aba abre no toque (senão o navegador bloqueia) e recebe o endereço quando o pedido estiver gravado.
    const tab = window.open("", "_blank");
    const go = (url: string) => {
      if (!tab || tab.closed) return false;
      tab.opener = null;
      tab.location.replace(url);
      return true;
    };
    setSending(true);
    setFormError("");
    try {
      const result = await sendZiziOrder({ requestId: attempt.current.id, items: payload, customer, website });
      if (result.ok) {
        go(result.url);
        attempt.current = null;
        clearCart();
        setStep({ sent: result.url, code: result.code });
      } else if (result.url) {
        go(result.url);
        setStep({ sent: result.url, error: result.error });
      } else {
        tab?.close();
        setFormError(result.error);
      }
    } catch {
      const url = storeWhatsApp(message);
      go(url);
      setStep({ sent: url, error: "Sem conexão com a loja agora: o pedido não ficou registrado, mas você pode enviá-lo pelo WhatsApp." });
    } finally {
      setSending(false);
    }
  }

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 flex justify-end bg-[#2A1A1F]/50">
      <motion.div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sacola-titulo"
        onClick={(e) => e.stopPropagation()}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 260 }}
        className={`${s.root} w-full max-w-md h-full flex flex-col shadow-2xl`}
      >
        <div className="px-6 py-5 border-b border-[#2A1A1F]/10 flex items-center justify-between bg-white">
          <h2 id="sacola-titulo" className={`${s.display} text-2xl font-bold`}>
            {step === "review" ? "Confira o pedido" : typeof step === "object" ? "Pedido pronto" : `Sua sacola (${count})`}
          </h2>
          <button type="button" onClick={onClose} aria-label="Fechar sacola" className="p-2 rounded-full bg-[#F6E1DE] hover:bg-[#E8A3A8]">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className={`${s.ribbon} h-1.5 shrink-0`} aria-hidden="true" />

        {typeof step === "object" ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-4 text-center" role="status">
            <Check className="w-12 h-12 text-[#8C2A3C] mx-auto mt-8" aria-hidden="true" />
            <p className={`${s.display} text-2xl font-bold`}>{step.code ? `Pedido ${step.code} registrado` : "Falta enviar no WhatsApp"}</p>
            {step.error && <p className="text-sm font-semibold text-[#8C2A3C]">{step.error}</p>}
            <p className="text-sm text-[#6B5257]">
              O WhatsApp da loja abre com o pedido escrito: é só tocar em enviar. A loja confirma as peças, a entrega e o pagamento por lá.
            </p>
            <a href={step.sent} target="_blank" rel="noopener noreferrer" className={primaryButton}>
              <span className="inline-flex items-center gap-2"><MessageCircle className="w-4 h-4" aria-hidden="true" /> Abrir o WhatsApp de novo</span>
              <span className={arrowDot}><ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
            <button type="button" onClick={onClose} className="text-sm font-semibold underline underline-offset-4 hover:text-[#8C2A3C]">
              Voltar para a loja
            </button>
          </div>
        ) : !hydrated ? (
          <p className="p-6 text-sm text-[#6B5257]">Abrindo a sacola…</p>
        ) : lines.length === 0 ? (
          <div className="flex-1 text-center py-16 px-6">
            <ShoppingBag className="w-12 h-12 text-[#2A1A1F]/25 mx-auto mb-3" aria-hidden="true" />
            <p className="font-semibold">Sua sacola está vazia</p>
            <p className="text-sm text-[#6B5257] mt-1">Escolha a cor e o tamanho da peça e ponha na sacola. O pedido sai pronto no WhatsApp.</p>
            <Link href={`${STORE.path}#vitrine`} onClick={onClose} className="inline-flex mt-6 px-6 py-3 rounded-full bg-[#2A1A1F] hover:bg-[#8C2A3C] text-white text-sm font-semibold">
              Ver as peças
            </Link>
          </div>
        ) : step === "review" ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <p className={`${s.label} text-[#8C2A3C]`}>A mensagem que chega no WhatsApp da loja</p>
            <div className="bg-[#E6EFE6] p-4 rounded-xl">
              <p className="whitespace-pre-line rounded-lg rounded-tr-none bg-[#D9FDD3] p-3.5 text-sm leading-relaxed shadow-sm ml-6">{message}</p>
            </div>
            <p className="text-xs text-[#6B5257] leading-relaxed">
              Ao enviar, o pedido fica registrado na loja e o WhatsApp abre com essa mensagem e o número do pedido.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            <ul className="space-y-3" aria-label="Peças na sacola">
              {lines.map(({ product, item }) => {
                const key = itemKey(item);
                const src = photosFor(product, item.color)[0];
                const what = `${product.name} ${item.color} ${item.size === ONE_SIZE ? "tamanho único" : `tamanho ${item.size}`}`;
                return (
                  <li key={key} className="p-3 bg-white rounded-xl flex items-center justify-between gap-3 shadow-[0_1px_0_rgb(42_26_31/0.06)]">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`${s.photoFrame} relative w-14 h-[4.5rem] shrink-0 rounded-md overflow-hidden`}>
                        {src && <Image src={src} alt="" fill sizes="56px" unoptimized={isVector(src)} className="object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold leading-tight">
                          <Link href={productPath(product.slug)} onClick={onClose} className="hover:text-[#8C2A3C]">{product.name}</Link>
                        </h3>
                        <span className="text-xs text-[#6B5257] block">
                          {item.color} · {item.size === ONE_SIZE ? "Tamanho único" : `Tam. ${item.size}`}
                        </span>
                        <span className="text-sm font-semibold block mt-0.5">
                          {product.price === null ? "Preço a confirmar" : money(product.price * item.qty)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center rounded-full border border-[#2A1A1F]/20 shrink-0">
                      <button type="button" onClick={() => changeQty(key, -1)} aria-label={`${item.qty === 1 ? "Tirar" : "Diminuir quantidade de"} ${what}`} className="p-1.5 rounded-full hover:bg-[#F6E1DE]">
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="text-sm font-semibold w-6 text-center" aria-label={`${item.qty} unidades`}>{item.qty}</span>
                      <button type="button" onClick={() => changeQty(key, 1)} aria-label={`Aumentar quantidade de ${what}`} className="p-1.5 rounded-full hover:bg-[#F6E1DE]">
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="pt-5 border-t border-dashed border-[#2A1A1F]/25 space-y-3">
              <p className={`${s.label} text-[#8C2A3C]`}>Para a loja separar o pedido</p>
              <div>
                <label htmlFor="sacola-nome" className="block text-sm font-semibold mb-1">Seu nome</label>
                <input id="sacola-nome" autoComplete="name" maxLength={TEXT_MAX} value={customer.name} onChange={(e) => setCustomer({ name: e.target.value })} aria-invalid={Boolean(show("name"))} aria-describedby={show("name") ? "erro-sacola-nome" : undefined} className={inputClass} />
                {show("name") && <p id="erro-sacola-nome" className="mt-1 text-xs font-semibold text-[#8C2A3C]">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="sacola-fone" className="block text-sm font-semibold mb-1">Seu WhatsApp, com DDD</label>
                <input id="sacola-fone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(41) 99999-9999" maxLength={PHONE_MAX} value={customer.phone} onChange={(e) => setCustomer({ phone: e.target.value })} aria-invalid={Boolean(show("phone"))} aria-describedby={show("phone") ? "erro-sacola-fone" : undefined} className={inputClass} />
                {show("phone") && <p id="erro-sacola-fone" className="mt-1 text-xs font-semibold text-[#8C2A3C]">{errors.phone}</p>}
              </div>

              <fieldset aria-describedby={show("receive") ? "erro-sacola-entrega" : undefined}>
                <legend className="text-sm font-semibold mb-1">Como quer receber?</legend>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ["entrega", "Entrega", Truck],
                    ["retirada", "Retirar na loja", Store],
                  ] as const).map(([value, label, Icon]) => (
                    <label key={value} className="flex items-center gap-2 p-3 rounded-lg border border-[#2A1A1F]/20 bg-white text-sm font-semibold cursor-pointer has-[:checked]:border-[#8C2A3C] has-[:checked]:bg-[#F6E1DE] has-[:checked]:ring-1 has-[:checked]:ring-[#8C2A3C] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#2A1A1F]">
                      <input id={value === "entrega" ? "sacola-entrega" : undefined} type="radio" name="sacola-receber" className="sr-only" checked={customer.receive === value} onChange={() => setCustomer({ receive: value })} />
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {label}
                    </label>
                  ))}
                </div>
                {show("receive") && <p id="erro-sacola-entrega" className="mt-1 text-xs font-semibold text-[#8C2A3C]">{errors.receive}</p>}
              </fieldset>

              {customer.receive === "entrega" && (
                <div>
                  <label htmlFor="sacola-endereco" className="block text-sm font-semibold mb-1">Rua, número, bairro e cidade</label>
                  <input id="sacola-endereco" autoComplete="street-address" maxLength={TEXT_MAX} value={customer.address} onChange={(e) => setCustomer({ address: e.target.value })} aria-invalid={Boolean(show("address"))} aria-describedby={show("address") ? "erro-sacola-endereco" : undefined} className={inputClass} />
                  {show("address") && <p id="erro-sacola-endereco" className="mt-1 text-xs font-semibold text-[#8C2A3C]">{errors.address}</p>}
                </div>
              )}

              <div>
                <label htmlFor="sacola-obs" className="block text-sm font-semibold mb-1">Observação (opcional)</label>
                {/* Campo isca: escondido de pessoas, robôs preenchem. */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />
                <input id="sacola-obs" maxLength={TEXT_MAX} placeholder="Ex.: é para presente, pode embrulhar?" value={customer.note} onChange={(e) => setCustomer({ note: e.target.value })} className={inputClass} />
              </div>
            </div>
          </div>
        )}

        {hydrated && lines.length > 0 && typeof step !== "object" && (
          <div className="p-6 border-t border-[#2A1A1F]/10 bg-white space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="font-semibold">Total</span>
              <span className={`${s.display} text-3xl font-bold text-[#8C2A3C]`}>{money(total)}</span>
            </div>
            {unpriced > 0 && <p className="text-xs font-semibold">+ {unpriced} {unpriced === 1 ? "peça" : "peças"} com preço a confirmar pela loja</p>}
            <p className="text-xs text-[#6B5257]">Entrega, troca e forma de pagamento a loja combina com você no WhatsApp.</p>
            {step === "review" ? (
              <>
                {formError && <p className="text-sm font-semibold text-[#8C2A3C]" role="alert">{formError}</p>}
                <button type="button" onClick={send} disabled={sending} aria-busy={sending} className={`${primaryButton} disabled:opacity-70`}>
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="w-4 h-4" aria-hidden="true" /> {sending ? "Registrando o pedido…" : "Enviar pedido no WhatsApp"}
                  </span>
                  <span className={arrowDot}><ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
                  <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
                </button>
                <button type="button" onClick={() => setStep("cart")} className="w-full text-sm font-semibold underline underline-offset-4 hover:text-[#8C2A3C]">
                  Mudar o pedido
                </button>
              </>
            ) : (
              <button type="button" onClick={review} className={primaryButton}>
                <span className="inline-flex items-center gap-2"><MessageCircle className="w-4 h-4" aria-hidden="true" /> Fazer pedido pelo WhatsApp</span>
                <span className={arrowDot}><ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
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
  const categories = useCategories();
  return (
    <footer className="bg-[#2A1A1F] text-[#FBF1EF] mt-24">
      <div className={`${s.ribbon} h-1.5`} aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <ZiziMark className="h-14 w-14" />
            <p className={`${s.display} text-3xl font-bold italic`}>{STORE.name}</p>
          </div>
          <p className="mt-4 text-sm text-[#E9D9DA] max-w-sm leading-relaxed">
            {STORE.motto}. Escolha a cor e o tamanho, ponha na sacola e mande o pedido pronto pelo WhatsApp.
          </p>
        </div>
        <nav aria-label="Rodapé" className="text-sm">
          <p className={`${s.label} text-[#E8A3A8] mb-3`}>Categorias</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={categoryPath(c.slug)} className="hover:text-[#E8A3A8]">{c.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="text-sm space-y-2">
          <p className={`${s.label} text-[#E8A3A8] mb-3`}>Fale com a loja</p>
          <a href={storeWhatsApp("Olá! Vi o catálogo e quero tirar uma dúvida sobre uma peça.")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-[#E8A3A8]">
            <MessageCircle className="w-4 h-4" aria-hidden="true" /> WhatsApp<span className="sr-only"> (abre em nova aba)</span>
          </a>
          <a href={STORE.instagram} target="_blank" rel="noopener noreferrer" className="block hover:text-[#E8A3A8]">
            Instagram {STORE.instagramHandle}<span className="sr-only"> (abre em nova aba)</span>
          </a>
          <Link href={`${STORE.path}#meu-tamanho`} className="block hover:text-[#E8A3A8]">Qual é o meu tamanho?</Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="rounded-2xl border border-[#E8A3A8]/60 p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <p className="text-sm text-[#E9D9DA] max-w-2xl leading-relaxed">
            <strong className="text-white">Loja virtual feita pela NexuSync</strong> para a {STORE.name}: categorias, página de cada peça com fotos por cor, grade de tamanhos, sacola e pedido registrado e enviado pelo WhatsApp.
          </p>
          <Link href={SOLUTION_PATHS["loja-virtual"]} className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#E8A3A8] text-[#2A1A1F] font-semibold text-sm pl-5 pr-1.5 py-1.5 hover:bg-white">
            Quero uma loja assim
            <span className="w-9 h-9 grid place-items-center rounded-full bg-[#2A1A1F]/10"><ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
          </Link>
        </div>
        <p className="pt-8 text-xs text-[#C9B6B9]">
          © {CURRENT_YEAR} {STORE.name} · Pagamento, entrega e troca combinados pelo WhatsApp{IS_DEMO ? " · Peças e preços de teste" : ""}
        </p>
      </div>
    </footer>
  );
}
