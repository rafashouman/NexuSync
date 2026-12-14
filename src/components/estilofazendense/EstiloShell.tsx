"use client";

import Image from "next/image";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, MapPin, MessageCircle, Minus, Plus, ShoppingCart, Store, Truck, X } from "lucide-react";
import { sendEstiloOrder } from "@/app/actions/estiloPedidos";
import { SOLUTION_PATHS } from "@/data/commercialRoutes";
import { useFocusTrap } from "@/components/ui/useFocusTrap";
import { addToCart, changeQty, clearCart, itemKey, PHONE_MAX, setCustomer, TEXT_MAX, useCart, useHydrated } from "./cart-store";
import { CATEGORY_LABELS, STORE, money, photosFor, productPath, storeWhatsApp, type Product } from "./catalog";
import { useCatalog } from "./catalog-context";
import { estiloDisplay, estiloText } from "./fonts";
import { cartLines, cartTotal, customerErrors, orderMessage } from "./order";
import s from "./estilo.module.css";

type Shop = { add: (product: Product, color: string) => void; openCart: () => void };

const ShopContext = createContext<Shop | null>(null);

export function useShop() {
  const shop = useContext(ShopContext);
  if (!shop) throw new Error("useShop fora do EstiloShell");
  return shop;
}

const CURRENT_YEAR = new Date().getFullYear();

/** Moldura da loja: topo com o carrinho, carrinho lateral com o pedido no WhatsApp e rodapé. Vale para o catálogo e as páginas de produto. */
export function EstiloShell({ children }: { children: React.ReactNode }) {
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(id);
  }, [toast]);

  const shop: Shop = {
    add(product, color) {
      addToCart(product, color);
      setToast(`${product.name} (${color.toLowerCase()}) no carrinho`);
      setBump((n) => n + 1);
    },
    openCart: () => setCartOpen(true),
  };

  return (
    <ShopContext.Provider value={shop}>
      <main id="conteudo" className={`demo-light ${s.root} ${estiloDisplay.variable} ${estiloText.variable} min-h-screen antialiased overflow-x-hidden selection:bg-[#F2B705] selection:text-[#1E1C1A]`}>
        <Header bump={bump} onCart={() => setCartOpen(true)} />
        <Toast toast={toast} onCart={() => setCartOpen(true)} />
        {children}
        <Footer />
        <AnimatePresence>{cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}</AnimatePresence>
      </main>
    </ShopContext.Provider>
  );
}

/** A marca da loja: triângulo, círculo vermelho e barra amarela, como no logo dela. */
export function BrandMark({ className = "h-9 w-14" }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 36" className={className} aria-hidden="true">
      <path d="M2 34 L18 3 L34 34 Z" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="27" y="15" width="27" height="11" fill="#F2B705" />
      <circle cx="27" cy="20.5" r="10" fill="#B3141A" />
    </svg>
  );
}

function Header({ bump, onCart }: { bump: number; onCart: () => void }) {
  const { items } = useCart();
  const hydrated = useHydrated();
  const count = hydrated ? items.reduce((sum, i) => sum + i.qty, 0) : 0;
  return (
    <header className="sticky top-0 z-40 bg-[#F5F0E6]/95 backdrop-blur border-b-2 border-[#1E1C1A]">
      <div className="bg-[#1E1C1A] text-[#F5F0E6] text-xs">
        <p className="max-w-7xl mx-auto px-4 sm:px-6 py-1.5 flex items-center gap-2">
          <MapPin className="w-3.5 h-3.5 text-[#F2B705] shrink-0" aria-hidden="true" />
          Móveis pronta entrega · Atendemos {STORE.area}
        </p>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href={STORE.path} className="flex items-center gap-3 text-[#1E1C1A]">
          <BrandMark />
          <span className="leading-none">
            <span className={`${s.display} block text-xl sm:text-2xl font-extrabold uppercase`}>
              Estilo <span className="text-[#B3141A]">Fazendense</span>
            </span>
            <span className="block text-[11px] font-medium text-[#5B544B] mt-0.5">{STORE.tagline}</span>
          </span>
        </Link>

        <nav aria-label="Seções da loja" className="hidden md:flex items-center gap-6 text-sm font-bold">
          <Link href={`${STORE.path}#vitrine`} className="hover:text-[#B3141A]">Destaques</Link>
          <Link href={`${STORE.path}#catalogo`} className="hover:text-[#B3141A]">Catálogo</Link>
          <Link href={`${STORE.path}#como-comprar`} className="hover:text-[#B3141A]">Como comprar</Link>
          <Link href={`${STORE.path}#medida`} className="hover:text-[#B3141A]">Cabe na parede?</Link>
        </nav>

        <button
          type="button"
          onClick={onCart}
          aria-label={`Abrir carrinho, ${count} ${count === 1 ? "item" : "itens"}`}
          className="inline-flex items-stretch bg-[#1E1C1A] text-white hover:bg-[#B3141A] transition-colors"
        >
          <motion.span key={bump} animate={bump ? { rotate: [0, -14, 10, 0] } : undefined} transition={{ duration: 0.5 }} className="inline-flex items-center gap-2 px-3.5 py-2.5">
            <ShoppingCart className="w-4 h-4" aria-hidden="true" />
            <span className="text-sm font-bold hidden sm:inline">Carrinho</span>
          </motion.span>
          <span className="px-3 grid place-items-center bg-[#F2B705] text-[#1E1C1A] text-sm font-extrabold">{count}</span>
        </button>
      </div>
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
            className="pointer-events-auto flex items-center gap-3 bg-[#1E1C1A] pl-4 text-sm font-bold text-white shadow-2xl"
          >
            <Check className="h-4 w-4 text-[#F2B705]" aria-hidden="true" />
            <span className="py-3">{toast}</span>
            <button type="button" onClick={onCart} className="self-stretch px-4 bg-[#F2B705] text-[#1E1C1A] font-extrabold hover:bg-white">
              Ver carrinho
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------------------------------------------------------- carrinho */

type Step = "cart" | "review" | { sent: string; code?: string; error?: string };

const inputClass =
  "w-full px-3.5 py-2.5 bg-white border-2 border-[#1E1C1A]/25 text-sm text-[#1E1C1A] placeholder-[#5B544B] focus:outline-none focus:border-[#1E1C1A] aria-[invalid=true]:border-[#B3141A]";

const primaryButton =
  "w-full inline-flex items-stretch justify-between bg-[#B3141A] hover:bg-[#8C0F14] text-white font-extrabold text-sm transition-colors";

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
      const first = errors.name ? "carrinho-nome" : errors.phone ? "carrinho-fone" : errors.receive ? "carrinho-entrega" : "carrinho-endereco";
      document.getElementById(first)?.focus();
      return;
    }
    setStep("review");
  }

  async function send() {
    if (sending) return;
    const payload = lines.map(({ item }) => ({ slug: item.slug, color: item.color, qty: item.qty }));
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
      const result = await sendEstiloOrder({ requestId: attempt.current.id, items: payload, customer, website });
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
    <div onClick={onClose} className="fixed inset-0 z-50 flex justify-end bg-[#1E1C1A]/55">
      <motion.div
        ref={trapRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="carrinho-titulo"
        onClick={(e) => e.stopPropagation()}
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 260 }}
        className={`${s.root} w-full max-w-md h-full flex flex-col border-l-2 border-[#1E1C1A] shadow-2xl`}
      >
        <div className="px-6 py-5 border-b-2 border-[#1E1C1A] flex items-center justify-between bg-white">
          <h2 id="carrinho-titulo" className={`${s.display} text-2xl font-extrabold uppercase`}>
            {step === "review" ? "Confira o pedido" : typeof step === "object" ? "Pedido pronto" : `Seu carrinho (${count})`}
          </h2>
          <button type="button" onClick={onClose} aria-label="Fechar carrinho" className="p-2 bg-[#EBE3D3] hover:bg-[#F2B705]">
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {typeof step === "object" ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-4 text-center" role="status">
            <Check className="w-12 h-12 text-[#B3141A] mx-auto mt-8" aria-hidden="true" />
            {step.code ? (
              <p className={`${s.display} text-2xl font-extrabold uppercase`}>Pedido {step.code} registrado</p>
            ) : (
              <p className={`${s.display} text-2xl font-extrabold uppercase`}>Falta enviar no WhatsApp</p>
            )}
            {step.error && <p className="text-sm font-bold text-[#B3141A]">{step.error}</p>}
            <p className="text-sm text-[#5B544B]">
              O WhatsApp da loja abre com o pedido escrito: é só tocar em enviar. A loja confirma a disponibilidade, a entrega e o pagamento por lá.
            </p>
            <a href={step.sent} target="_blank" rel="noopener noreferrer" className={primaryButton}>
              <span className="px-5 py-4 inline-flex items-center gap-2"><MessageCircle className="w-4 h-4" aria-hidden="true" /> Abrir o WhatsApp de novo</span>
              <span className="px-4 grid place-items-center bg-[#8C0F14]"><ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
            </a>
            <button type="button" onClick={onClose} className="text-sm font-bold underline underline-offset-4 hover:text-[#B3141A]">
              Voltar ao catálogo
            </button>
          </div>
        ) : !hydrated ? (
          <p className="p-6 text-sm text-[#5B544B]">Abrindo o carrinho…</p>
        ) : lines.length === 0 ? (
          <div className="flex-1 text-center py-16 px-6">
            <ShoppingCart className="w-12 h-12 text-[#1E1C1A]/25 mx-auto mb-3" aria-hidden="true" />
            <p className="font-bold">Seu carrinho está vazio</p>
            <p className="text-sm text-[#5B544B] mt-1">Escolha a cor do móvel e ponha no carrinho. O pedido sai pronto no WhatsApp.</p>
            <Link href={`${STORE.path}#catalogo`} onClick={onClose} className="inline-flex mt-6 px-6 py-3 bg-[#1E1C1A] hover:bg-[#B3141A] text-white text-sm font-extrabold">
              Ver o catálogo
            </Link>
          </div>
        ) : step === "review" ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B3141A]">A mensagem que chega no WhatsApp da loja</p>
            <div className="bg-[#E6EFE6] p-4">
              <p className="whitespace-pre-line rounded-lg rounded-tr-none bg-[#D9FDD3] p-3.5 text-sm leading-relaxed shadow-sm ml-6">{message}</p>
            </div>
            <p className="text-xs text-[#5B544B] leading-relaxed">
              Ao enviar, o pedido fica registrado na loja e o WhatsApp abre com essa mensagem e o número do pedido.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            <ul className="space-y-3" aria-label="Móveis no carrinho">
              {lines.map(({ product, item }) => {
                const key = itemKey(item);
                return (
                  <li key={key} className="p-3 bg-white border-2 border-[#1E1C1A]/15 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`${s.photoFrame} relative w-16 h-16 shrink-0`}>
                        <Image src={photosFor(product, item.color)[0]} alt="" fill sizes="64px" className="object-contain" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold leading-tight">
                          <Link href={productPath(product.slug)} onClick={onClose} className="hover:text-[#B3141A]">{product.name}</Link>
                        </h3>
                        <span className="text-xs text-[#5B544B] block">Cor: {item.color}</span>
                        <span className="text-sm font-extrabold block mt-0.5">
                          {product.price === null ? "Preço a confirmar" : money(product.price * item.qty)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center border-2 border-[#1E1C1A]/20 shrink-0">
                      <button type="button" onClick={() => changeQty(key, -1)} aria-label={`${item.qty === 1 ? "Tirar" : "Diminuir quantidade de"} ${product.name} ${item.color}`} className="p-1.5 hover:bg-[#EBE3D3]">
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="text-sm font-bold w-6 text-center" aria-label={`${item.qty} unidades`}>{item.qty}</span>
                      <button type="button" onClick={() => changeQty(key, 1)} aria-label={`Aumentar quantidade de ${product.name} ${item.color}`} className="p-1.5 hover:bg-[#EBE3D3]">
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="pt-5 border-t-2 border-dashed border-[#1E1C1A]/25 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#B3141A]">Para a loja separar o pedido</p>
              <div>
                <label htmlFor="carrinho-nome" className="block text-sm font-bold mb-1">Seu nome</label>
                <input id="carrinho-nome" autoComplete="name" maxLength={TEXT_MAX} value={customer.name} onChange={(e) => setCustomer({ name: e.target.value })} aria-invalid={Boolean(show("name"))} aria-describedby={show("name") ? "erro-carrinho-nome" : undefined} className={inputClass} />
                {show("name") && <p id="erro-carrinho-nome" className="mt-1 text-xs font-bold text-[#B3141A]">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="carrinho-fone" className="block text-sm font-bold mb-1">Seu WhatsApp, com DDD</label>
                <input id="carrinho-fone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(41) 99999-9999" maxLength={PHONE_MAX} value={customer.phone} onChange={(e) => setCustomer({ phone: e.target.value })} aria-invalid={Boolean(show("phone"))} aria-describedby={show("phone") ? "erro-carrinho-fone" : undefined} className={inputClass} />
                {show("phone") && <p id="erro-carrinho-fone" className="mt-1 text-xs font-bold text-[#B3141A]">{errors.phone}</p>}
              </div>

              <fieldset aria-describedby={show("receive") ? "erro-carrinho-entrega" : undefined}>
                <legend className="text-sm font-bold mb-1">Como quer receber?</legend>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ["entrega", "Entrega", Truck],
                    ["retirada", "Retirar na loja", Store],
                  ] as const).map(([value, label, Icon]) => (
                    <label key={value} className="flex items-center gap-2 p-3 border-2 border-[#1E1C1A]/20 bg-white text-sm font-bold cursor-pointer has-[:checked]:border-[#1E1C1A] has-[:checked]:bg-[#F2B705] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#B3141A]">
                      <input id={value === "entrega" ? "carrinho-entrega" : undefined} type="radio" name="carrinho-receber" className="sr-only" checked={customer.receive === value} onChange={() => setCustomer({ receive: value })} />
                      <Icon className="w-4 h-4" aria-hidden="true" />
                      {label}
                    </label>
                  ))}
                </div>
                {show("receive") && <p id="erro-carrinho-entrega" className="mt-1 text-xs font-bold text-[#B3141A]">{errors.receive}</p>}
              </fieldset>

              {customer.receive === "entrega" && (
                <div>
                  <label htmlFor="carrinho-endereco" className="block text-sm font-bold mb-1">Rua, número, bairro e cidade</label>
                  <input id="carrinho-endereco" autoComplete="street-address" maxLength={TEXT_MAX} value={customer.address} onChange={(e) => setCustomer({ address: e.target.value })} aria-invalid={Boolean(show("address"))} aria-describedby={show("address") ? "erro-carrinho-endereco" : "dica-carrinho-endereco"} className={inputClass} />
                  {show("address") ? (
                    <p id="erro-carrinho-endereco" className="mt-1 text-xs font-bold text-[#B3141A]">{errors.address}</p>
                  ) : (
                    <p id="dica-carrinho-endereco" className="mt-1 text-xs text-[#5B544B]">Atendemos {STORE.area}.</p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="carrinho-obs" className="block text-sm font-bold mb-1">Observação (opcional)</label>
                {/* Campo isca: escondido de pessoas, robôs preenchem. */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" />
                <input id="carrinho-obs" maxLength={TEXT_MAX} placeholder="Ex.: prédio sem elevador, 2º andar" value={customer.note} onChange={(e) => setCustomer({ note: e.target.value })} className={inputClass} />
              </div>
            </div>
          </div>
        )}

        {hydrated && lines.length > 0 && typeof step !== "object" && (
          <div className="p-6 border-t-2 border-[#1E1C1A] bg-white space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="font-bold">Total</span>
              <span className={`${s.display} text-3xl font-extrabold text-[#B3141A]`}>{money(total)}</span>
            </div>
            {unpriced > 0 && <p className="text-xs font-bold">+ {unpriced} {unpriced === 1 ? "item" : "itens"} com preço a confirmar pela loja</p>}
            <p className="text-xs text-[#5B544B]">Entrega e forma de pagamento a loja combina com você no WhatsApp.</p>
            {step === "review" ? (
              <>
                {formError && <p className="text-sm font-bold text-[#B3141A]" role="alert">{formError}</p>}
                <button type="button" onClick={send} disabled={sending} aria-busy={sending} className={`${primaryButton} disabled:opacity-70`}>
                  <span className="px-5 py-4 inline-flex items-center gap-2">
                    <MessageCircle className="w-4 h-4" aria-hidden="true" /> {sending ? "Registrando o pedido…" : "Enviar pedido no WhatsApp"}
                  </span>
                  <span className="px-4 grid place-items-center bg-[#8C0F14]"><ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
                  <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
                </button>
                <button type="button" onClick={() => setStep("cart")} className="w-full text-sm font-bold underline underline-offset-4 hover:text-[#B3141A]">
                  Mudar o pedido
                </button>
              </>
            ) : (
              <button type="button" onClick={review} className={primaryButton}>
                <span className="px-5 py-4 inline-flex items-center gap-2"><MessageCircle className="w-4 h-4" aria-hidden="true" /> Fazer pedido pelo WhatsApp</span>
                <span className="px-4 grid place-items-center bg-[#8C0F14]"><ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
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
    <footer className="bg-[#1E1C1A] text-[#F5F0E6] mt-20">
      <div className="h-2 grid grid-cols-[1fr_2fr]" aria-hidden="true"><span className="bg-[#B3141A]" /><span className="bg-[#F2B705]" /></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid gap-10 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3 text-[#F5F0E6]">
            <BrandMark className="h-10 w-16" />
            <p className={`${s.display} text-2xl font-extrabold uppercase`}>
              Estilo <span className="text-[#F2B705]">Fazendense</span>
            </p>
          </div>
          <p className="mt-4 text-sm text-[#D9D2C5] max-w-sm leading-relaxed">
            Móveis pronta entrega para {STORE.area}. Escolha a cor, ponha no carrinho e mande o pedido pronto pelo WhatsApp.
          </p>
        </div>
        <nav aria-label="Rodapé" className="text-sm space-y-2">
          <p className={`${s.display} text-lg font-extrabold uppercase text-[#F2B705]`}>Catálogo</p>
          <Link href={`${STORE.path}#catalogo`} className="block hover:text-[#F2B705]">{CATEGORY_LABELS.cozinhas} e {CATEGORY_LABELS.armarios.toLowerCase()}</Link>
          <Link href={`${STORE.path}#como-comprar`} className="block hover:text-[#F2B705]">Como comprar</Link>
          <Link href={`${STORE.path}#medida`} className="block hover:text-[#F2B705]">Cabe na minha parede?</Link>
        </nav>
        <div className="text-sm space-y-2">
          <p className={`${s.display} text-lg font-extrabold uppercase text-[#F2B705]`}>Fale com a loja</p>
          <a href={storeWhatsApp("Olá! Vi o catálogo e quero tirar uma dúvida sobre um móvel.")} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-[#F2B705]">
            <MessageCircle className="w-4 h-4" aria-hidden="true" /> WhatsApp<span className="sr-only"> (abre em nova aba)</span>
          </a>
          <a href={STORE.instagram} target="_blank" rel="noopener noreferrer" className="block hover:text-[#F2B705]">
            Instagram @estilofazendense<span className="sr-only"> (abre em nova aba)</span>
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12">
        <div className="border-2 border-[#F2B705] p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <p className="text-sm text-[#D9D2C5] max-w-2xl leading-relaxed">
            <strong className="text-white">Catálogo feito pela NexuSync</strong> para a {STORE.name}: página para cada móvel com fotos, escolha de cor, carrinho e pedido registrado e enviado pelo WhatsApp.
          </p>
          <Link href={SOLUTION_PATHS["loja-virtual"]} className="inline-flex shrink-0 items-stretch bg-[#F2B705] text-[#1E1C1A] font-extrabold text-sm hover:bg-white">
            <span className="px-5 py-3.5">Quero um catálogo assim</span>
            <span className="px-3.5 grid place-items-center bg-[#1E1C1A]/10"><ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
          </Link>
        </div>
        <p className="pt-8 text-xs text-[#BDB5A6]">© {CURRENT_YEAR} {STORE.name} · Pagamento e entrega combinados pelo WhatsApp</p>
      </div>
    </footer>
  );
}
