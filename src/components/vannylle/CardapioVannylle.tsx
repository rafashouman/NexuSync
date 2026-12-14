"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, CalendarHeart, Check, ChevronLeft, ChevronRight, CreditCard, Gift, Info, MapPin, MessageCircle,
  Minus, Plus, ShoppingBag, Snowflake, Truck, Users, X,
} from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { addToCart, clearCart, setQty, useCart } from "./cart";
import { vanDisplay, vanScript, vanText } from "./fonts";
import {
  CATEGORIES, IS_DEMO, MAX_QTY, PARTIES, PRODUCTS, STORE, cartLines, cartTotal, checkoutErrors, fullName, img, money,
  capitalize, orderMessage, sizeForParty, sizeText, whatsappLink,
  type Category, type Checkout, type Party, type Payment, type Product, type SizeId,
} from "./menu";
import s from "./vannylle.module.css";

const DAY = 86_400_000;
const CURRENT_YEAR = 2026;

/* ---------- prazo de encomenda (relógio só no navegador) ---------- */

function subscribeClock(cb: () => void) {
  const id = window.setInterval(cb, 60_000);
  return () => window.clearInterval(id);
}
const minuteNow = () => Math.floor(Date.now() / 60_000) * 60_000;

function useDeadline() {
  const now = useSyncExternalStore(subscribeClock, minuteNow, () => null);
  if (now === null) return { state: "unknown" as const, days: 0 };
  const left = new Date(STORE.deadline).getTime() - now;
  if (left <= 0) return { state: "closed" as const, days: 0 };
  return { state: "open" as const, days: Math.ceil(left / DAY) };
}

function DeadlineText() {
  const { state, days } = useDeadline();
  if (state === "closed") return <>Encomendas de Natal encerradas. Chame no WhatsApp para saber se ainda tem doce pronto.</>;
  if (state === "open" && days === 1) return <>Último dia: pedidos até hoje, {STORE.deadlineLabel}, ou enquanto houver vaga.</>;
  if (state === "open") return <>Faltam <strong>{days} dias</strong>: pedidos até {STORE.deadlineLabel} ou enquanto houver vaga.</>;
  return <>Pedidos até {STORE.deadlineLabel} ou enquanto houver vaga.</>;
}

/* ---------- página ---------- */

export function CardapioVannylle() {
  const [party, setParty] = useState<Party | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const items = useCart();
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <main
      id="conteudo"
      className={`demo-light ${s.root} ${vanScript.variable} ${vanDisplay.variable} ${vanText.variable} min-h-screen antialiased overflow-x-hidden selection:bg-[#F3C9CC]`}
    >
      <Header count={count} onCart={() => setCartOpen(true)} />
      <Hero />
      <Letter />
      <PartyPicker party={party} onChange={setParty} />
      {CATEGORIES.map((c, i) => (
        <MenuSection key={c.id} category={c} party={party} flip={i % 2 === 1} />
      ))}
      <HowToOrder />
      <Closing />
      <Footer />

      <AnimatePresence>
        {count > 0 && !cartOpen && (
          <motion.button
            type="button"
            onClick={() => setCartOpen(true)}
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className={`${s.btnCoral} fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full pl-4 pr-5 py-3 font-semibold shadow-xl md:hidden`}
          >
            <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            Ver sacola ({count})
          </motion.button>
        )}
      </AnimatePresence>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </main>
  );
}

/* ---------- topo ---------- */

function Header({ count, onCart }: { count: number; onCart: () => void }) {
  return (
    <header className="sticky top-0 z-40 bg-[#FBF7F2]/90 backdrop-blur border-b border-[#D9888E]/25">
      {IS_DEMO && (
        <div className="bg-[#3A2A2B] text-[#FBF7F2] text-xs">
          <p className="max-w-6xl mx-auto px-4 sm:px-6 py-1.5 flex items-center gap-2">
            <Info className="w-3.5 h-3.5 text-[#E3AA41] shrink-0" aria-hidden="true" />
            Demonstração: doces e preços reais da Vannylle. O pedido de teste vai para a NexuSync.
          </p>
        </div>
      )}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <a href="#topo" className="flex items-center gap-3">
          <Image src={img("logo")} alt="" width={44} height={44} className="rounded-full" />
          <span className="leading-tight">
            <span className={`${s.display} block text-lg font-bold text-[#B9646C]`}>{STORE.name}</span>
            <span className={`${s.label} block text-[0.6rem] text-[#A87A22]`}>Menu de Natal</span>
          </span>
        </a>
        <nav aria-label="Cardápio" className="hidden md:block">
          <ul className="flex items-center gap-6 text-sm font-medium">
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} className="hover:text-[#B9646C] underline-offset-4 hover:underline">{c.title}</a>
              </li>
            ))}
            <li><a href="#encomendar" className="hover:text-[#B9646C] underline-offset-4 hover:underline">Como encomendar</a></li>
          </ul>
        </nav>
        <button type="button" onClick={onCart} className={`${s.btnCoral} relative flex items-center gap-2 rounded-full pl-3.5 pr-4 h-11 text-sm font-semibold`}>
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          Sacola
          <span key={count} className={`${count ? s.bump : ""} grid place-items-center min-w-6 h-6 px-1 rounded-full bg-white text-[#B9646C] text-xs font-bold`}>
            {count}
          </span>
        </button>
      </div>
    </header>
  );
}

const FEATURED = [
  { src: img("travessa-morango"), title: "Delícia de Morango", tag: "Travessa", href: "#travessas" },
  { src: img("taca"), title: "Taças de 1,250 litro", tag: "Serve de 6 a 10", href: "#tacas" },
  { src: img("chocotone-caixa"), title: "Chocotone Trufado", tag: "Para presentear", href: "#chocotones" },
  { src: img("torta-maracuja-chocolate"), title: "Torta de Maracujá com Chocolate", tag: "Torta", href: "#tortas" },
  { src: img("travessa-maracuja"), title: "Delícia de Maracujá", tag: "Travessa", href: "#travessas" },
  { src: img("torta-limao"), title: "Torta de Limão", tag: "Torta", href: "#tortas" },
];

function Snow() {
  return (
    <div className={s.snow} aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => {
        const size = 3 + (i * 7) % 5;
        return (
          <span
            key={i}
            className={s.flake}
            style={{
              left: `${(i * 37 + 11) % 100}%`,
              width: size,
              height: size,
              opacity: 0.55 + ((i * 13) % 40) / 100,
              animationDuration: `${10 + (i * 5) % 9}s`,
              animationDelay: `-${(i * 1.7) % 12}s`,
              ["--drift" as string]: `${((i * 23) % 60) - 30}px`,
            }}
          />
        );
      })}
    </div>
  );
}

function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const go = (step: number) => setIndex((i) => (i + step + FEATURED.length) % FEATURED.length);
  const item = FEATURED[index];

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % FEATURED.length), 5000);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <section id="topo" aria-labelledby="hero-titulo" className="relative overflow-hidden">
      <div className={`${s.wash} absolute inset-0 opacity-50`} aria-hidden="true" />
      <Snow />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-16 lg:pt-14 lg:pb-24 grid gap-12 lg:grid-cols-[1fr_1.05fr] items-center">
        <div className="min-w-0 relative z-10">
          <p className={`${s.label} inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-[#A87A22] border border-[#E3AA41]/40`}>
            <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />
            {STORE.collection}
          </p>
          <h1 id="hero-titulo" className="mt-6">
            <span className={`${s.script} block text-[6.5rem] sm:text-[9rem] text-[#D9888E] -ml-1`}>Natal</span>
            <span className={`${s.display} block -mt-2 sm:-mt-4 text-2xl sm:text-3xl tracking-[0.32em] uppercase text-[#3A2A2B]`}>Menu especial</span>
          </h1>
          <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-[#5f4a49]">
            Chocotones trufados, travessas, taças e tortas feitos à mão pela {STORE.name}. Escolha os doces da sua ceia,
            ponha na sacola e mande a encomenda pelo WhatsApp.
          </p>
          <p className={`${s.paperCard} mt-6 inline-flex items-start gap-3 rounded-2xl px-4 py-3 text-sm max-w-md`}>
            <CalendarHeart className="w-5 h-5 text-[#D9888E] shrink-0 mt-0.5" aria-hidden="true" />
            <span><DeadlineText /></span>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#cardapio" className={`${s.btnCoral} inline-flex items-center gap-2 rounded-full px-6 h-12 font-semibold`}>
              Ver os doces <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a href="#encomendar" className={`${s.btnGhost} inline-flex items-center rounded-full px-6 h-12 font-semibold`}>
              Como encomendar
            </a>
          </div>
        </div>

        {/* Vitrine: mancha rosa, arco com o doce em destaque e ilustrações de Natal em volta */}
        <div
          className="relative min-w-0 mx-auto w-full max-w-[30rem] aspect-[860/1000]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div className={`${s.blob} absolute inset-0 scale-110`} aria-hidden="true" />
          <Image src={img("bola-rosa")} alt="" width={70} height={109} className={`${s.swing} absolute -top-2 left-[12%] w-12 sm:w-16 h-auto z-20`} aria-hidden="true" />
          <Image src={img("bola-vermelha")} alt="" width={44} height={101} className={`${s.swingSlow} absolute -top-2 right-[16%] w-8 sm:w-10 h-auto z-20`} aria-hidden="true" />
          <Image src={img("arvore")} alt="" width={300} height={405} className="absolute -left-[6%] bottom-[4%] w-[34%] h-auto z-10 drop-shadow-md" aria-hidden="true" />
          <Image src={img("presentes")} alt="" width={340} height={201} className="absolute -right-[8%] bottom-[0%] w-[42%] h-auto z-[5] drop-shadow-md" aria-hidden="true" />

          <div className={`${s.arch} absolute left-[22%] right-[14%] top-[10%] bottom-[16%] z-10`}>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={item.src}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                className="absolute inset-0"
              >
                <Image src={item.src} alt="" fill priority={index === 0} sizes="(min-width: 1024px) 340px, 64vw" className="object-cover" />
              </motion.div>
            </AnimatePresence>
            <a href={item.href} className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#3A2A2B]/80 via-[#3A2A2B]/40 to-transparent px-4 pb-4 pt-12 text-white">
              <span className={`${s.label} block text-[0.6rem] text-[#F7D9A4]`}>{item.tag}</span>
              <span className={`${s.display} block text-lg sm:text-xl font-bold leading-tight`}>{item.title}</span>
            </a>
          </div>

          <div className="absolute left-[22%] -bottom-2 z-30 flex items-center gap-2">
            <button type="button" onClick={() => go(-1)} aria-label="Doce anterior" className={s.roundBtn}>
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Próximo doce" className={s.roundBtn}>
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="ml-1 text-xs font-semibold text-[#7A6563] tabular-nums" aria-live="polite">
              {index + 1} / {FEATURED.length}
            </span>
          </div>
        </div>
      </div>
      <div className={`${s.garland} h-12 sm:h-14`} aria-hidden="true" />
    </section>
  );
}

/* ---------- carta de boas-vindas ---------- */

function Letter() {
  return (
    <section aria-labelledby="carta-titulo" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-20 grid gap-10 md:grid-cols-[0.8fr_1.2fr] items-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7 }}
        className="relative mx-auto w-full max-w-xs"
      >
        <div className={`${s.blob} absolute -inset-6`} aria-hidden="true" />
        <Image src={img("porta")} alt="Ilustração em aquarela de uma porta vermelha enfeitada com guirlanda de Natal" width={800} height={800} className="relative w-full h-auto" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="min-w-0"
      >
        <p className={`${s.label} text-[#A87A22]`}>Bem-vindos ao</p>
        <h2 id="carta-titulo" className={`${s.script} text-7xl sm:text-8xl text-[#D9888E]`}>Natal</h2>
        <p className={`${s.display} mt-4 text-xl sm:text-2xl italic leading-relaxed text-[#3A2A2B]`}>
          É com imenso carinho que apresentamos nossa {STORE.collection}. Cada doce é feito com ingredientes selecionados e muito
          amor, para tornar sua ceia ainda mais especial.
        </p>
        <p className="mt-4 text-[#5f4a49]">Conheça nossas delícias e deixe-se encantar!</p>
      </motion.div>
    </section>
  );
}

/* ---------- para quantas pessoas ---------- */

function PartyPicker({ party, onChange }: { party: Party | null; onChange: (p: Party | null) => void }) {
  const active = PARTIES.find((p) => p.id === party);
  const [current, setCurrent] = useState<string>(CATEGORIES[0].id);

  useEffect(() => {
    const els = CATEGORIES.map((c) => document.getElementById(c.id)).filter((e): e is HTMLElement => Boolean(e));
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setCurrent(hit.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  return (
    <div id="cardapio" className="scroll-mt-20">
      <section aria-labelledby="ceia-titulo" className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className={`${s.paperCard} relative overflow-hidden rounded-[2rem] px-5 py-8 sm:px-10 sm:py-10`}>
          <Image src={img("biscoito")} alt="" width={120} height={158} className={`${s.float} hidden sm:block absolute right-6 top-6 w-20 h-auto`} aria-hidden="true" />
          <p className={`${s.label} text-[#A87A22] flex items-center gap-2`}>
            <Users className="w-4 h-4" aria-hidden="true" /> Monte a sobremesa da ceia
          </p>
          <h2 id="ceia-titulo" className={`${s.display} mt-2 text-3xl sm:text-4xl font-bold`}>
            Para quantas pessoas é a sua <span className="italic text-[#D9888E]">ceia</span>?
          </h2>
          <p className="mt-2 max-w-xl text-[#5f4a49]">Toque em uma opção: o cardápio destaca os doces do tamanho certo e já marca a travessa pequena ou grande.</p>
          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Para quantas pessoas">
            {PARTIES.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={party === p.id}
                onClick={() => onChange(party === p.id ? null : p.id)}
                className={`${s.chip} rounded-full px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-2`}
              >
                {p.id === "presente" ? <Gift className="w-4 h-4" aria-hidden="true" /> : <Users className="w-4 h-4" aria-hidden="true" />}
                {p.label}
              </button>
            ))}
          </div>
          <p className="mt-4 min-h-6 text-sm text-[#7A6563]" aria-live="polite">
            {active ? (
              <>
                <Check className="inline w-4 h-4 text-[#D9888E] -mt-0.5" aria-hidden="true" /> {active.hint}{" "}
                <button type="button" onClick={() => onChange(null)} className="underline underline-offset-4 hover:text-[#B9646C]">Ver todos</button>
              </>
            ) : (
              "Mostrando todos os doces."
            )}
          </p>
        </div>
      </section>

      <nav aria-label="Grupos do cardápio" className="sticky top-16 z-30 mt-8 bg-[#FBF7F2]/90 backdrop-blur border-y border-[#D9888E]/20">
        <ul className={`${s.scrollRow} max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex gap-2 overflow-x-auto`}>
          {CATEGORIES.map((c) => (
            <li key={c.id} className="shrink-0">
              <a href={`#${c.id}`} aria-current={current === c.id ? "true" : undefined} className={`${s.chip} block rounded-full px-4 py-2 text-sm font-semibold`}>
                {c.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

/* ---------- seções do cardápio ---------- */

function MenuSection({ category, party, flip }: { category: Category; party: Party | null; flip: boolean }) {
  const products = PRODUCTS.filter((p) => p.category === category.id);
  return (
    <section id={category.id} aria-labelledby={`${category.id}-titulo`} className="scroll-mt-32 relative py-16 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <header className="relative text-center">
          <Image src={category.art} alt="" width={160} height={160} className={`${s.float} absolute left-1/2 -translate-x-[170%] sm:-translate-x-[230%] -top-4 w-16 sm:w-20 h-auto opacity-90`} aria-hidden="true" />
          <p className={`${s.script} text-5xl sm:text-6xl text-[#D9888E]`} aria-hidden="true">{category.script}</p>
          <h2 id={`${category.id}-titulo`} className={`${s.display} -mt-1 text-3xl sm:text-4xl font-bold uppercase tracking-[0.12em]`}>
            {category.title}
          </h2>
          <p className="mt-3 max-w-2xl mx-auto text-[#5f4a49]">{category.intro}</p>
          <div className={`${s.rule} mt-5 max-w-xs mx-auto`} aria-hidden="true">✦</div>
        </header>

        {category.layout === "rows" ? (
          <div className={`mt-10 grid gap-8 lg:gap-12 lg:grid-cols-2 items-start ${flip ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <Gallery photos={category.gallery ?? []} />
            <ul className="min-w-0 grid gap-4">
              {products.map((p, i) => (
                <ProductRow key={`${p.id}-${party}`} product={p} party={party} index={i} />
              ))}
            </ul>
          </div>
        ) : (
          <>
            {category.gallery && <SizeBanner photo={category.gallery[0]} />}
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p, i) => (
                <ProductCard key={`${p.id}-${party}`} product={p} party={party} index={i} />
              ))}
            </ul>
          </>
        )}

        <p className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-[#7A6563]">
          {category.care.map((line) => (
            <span key={line} className="inline-flex items-center gap-1.5">
              <Snowflake className="w-3 h-3 text-[#D9888E]" aria-hidden="true" />
              {line}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}

function Gallery({ photos }: { photos: { src: string; alt: string }[] }) {
  const [index, setIndex] = useState(0);
  if (!photos.length) return null;
  const photo = photos[index];
  const go = (step: number) => setIndex((i) => (i + step + photos.length) % photos.length);
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7 }}
      className="relative min-w-0 mx-auto w-full max-w-md lg:sticky lg:top-36"
    >
      <div className={`${s.blob} absolute -inset-8`} aria-hidden="true" />
      <div className={`${s.arch} relative aspect-square`}>
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div key={photo.src} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} className="absolute inset-0">
            <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 448px, 90vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
      </div>
      {photos.length > 1 && (
        <div className="relative mt-4 flex items-center justify-center gap-3">
          <button type="button" onClick={() => go(-1)} aria-label="Foto anterior" className={s.roundBtn}>
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <span className="text-xs font-semibold text-[#7A6563] tabular-nums">{index + 1} / {photos.length}</span>
          <button type="button" onClick={() => go(1)} aria-label="Próxima foto" className={s.roundBtn}>
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </motion.div>
  );
}

function SizeBanner({ photo }: { photo: { src: string; alt: string } }) {
  return (
    <div className={`${s.paperCard} mt-10 rounded-[2rem] p-4 sm:p-6 grid gap-6 md:grid-cols-[1.1fr_1fr] items-center`}>
      <div className={`${s.frame} relative aspect-[800/637] rounded-[1.5rem] overflow-hidden`}>
        <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 540px, 90vw" className="object-cover" />
      </div>
      <div className="min-w-0 px-1 sm:px-2">
        <p className={`${s.label} text-[#A87A22]`}>Dois tamanhos</p>
        <p className={`${s.display} mt-2 text-2xl sm:text-3xl font-bold`}>Qual travessa leva?</p>
        <dl className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white p-4 border border-[#D9888E]/30">
            <dt className={`${s.script} text-4xl text-[#D9888E]`}>Pequena</dt>
            <dd className="mt-1 text-sm"><strong className="block text-base">1000 ml</strong>4 porções</dd>
          </div>
          <div className="rounded-2xl bg-white p-4 border border-[#D9888E]/30">
            <dt className={`${s.script} text-4xl text-[#D9888E]`}>Grande</dt>
            <dd className="mt-1 text-sm"><strong className="block text-base">2000 ml</strong>10 a 12 porções</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

function SizePicker({ product, size, onChange }: { product: Product; size: SizeId; onChange: (s: SizeId) => void }) {
  if (product.sizes.length === 1) {
    return <p className="text-sm text-[#7A6563]">{capitalize(product.sizes[0].serves)}</p>;
  }
  return (
    <div role="radiogroup" aria-label={`Tamanho de ${product.name}`} className="grid grid-cols-2 gap-2">
      {product.sizes.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          aria-checked={size === option.id}
          onClick={() => onChange(option.id)}
          className={`${s.seg} rounded-xl px-3 py-2 text-left leading-tight transition-colors`}
        >
          <span className="block text-sm font-semibold">{option.label}</span>
          <span className="block text-xs opacity-80">{option.serves}</span>
        </button>
      ))}
    </div>
  );
}

function AddButton({ product, size, compact = false }: { product: Product; size: SizeId; compact?: boolean }) {
  const [added, setAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      onClick={() => {
        addToCart(product.id, size);
        setAdded(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setAdded(false), 1600);
      }}
      className={`${s.btnCoral} inline-flex items-center justify-center gap-2 rounded-full font-semibold ${compact ? "h-10 px-4 text-sm" : "h-11 px-5"}`}
    >
      {added ? <Check className="w-4 h-4" aria-hidden="true" /> : <ShoppingBag className="w-4 h-4" aria-hidden="true" />}
      <span aria-live="polite">{added ? "Na sacola" : "Pôr na sacola"}</span>
    </button>
  );
}

const fitsParty = (product: Product, party: Party | null) => !party || product.fits.includes(party);

function ProductCard({ product, party, index }: { product: Product; party: Party | null; index: number }) {
  const [size, setSize] = useState<SizeId>(() => sizeForParty(product, party));
  const price = product.sizes.find((o) => o.id === size)!.price;
  const fits = fitsParty(product, party);
  return (
    <motion.li
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: (index % 3) * 0.08 }}
      className={`min-w-0 transition-[opacity,filter] duration-300 ${fits ? "" : s.dim}`}
    >
      <article className={`${s.paperCard} h-full rounded-[1.75rem] p-3 flex flex-col`} aria-label={fullName(product)}>
        <div className={`${s.arch} relative aspect-square sm:aspect-[4/5]`}>
          {product.photo ? (
            <Image src={product.photo} alt={`${fullName(product)}`} fill sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 90vw" className="object-cover transition-transform duration-700 hover:scale-105" />
          ) : (
            <div className={`${s.wash} absolute inset-0 grid place-items-center`}>
              <div className={`${s.blob} absolute inset-6`} aria-hidden="true" />
              <Image src={product.art ?? img("presente")} alt="" width={220} height={220} className={`${s.float} relative w-[46%] h-auto drop-shadow`} />
              <p className={`${s.script} absolute bottom-6 inset-x-4 text-center text-4xl text-[#B9646C]`} aria-hidden="true">{product.name}</p>
            </div>
          )}
          {party && fits && (
            <span className={`${s.label} absolute top-4 left-1/2 -translate-x-1/2 rounded-full bg-white/95 px-3 py-1 text-[0.6rem] text-[#B9646C] shadow`}>
              Combina com a sua ceia
            </span>
          )}
        </div>
        <div className="px-2 pt-4 pb-2 flex flex-col gap-3 flex-1">
          <h3 className={`${s.display} text-xl font-bold leading-snug`}>{product.name}</h3>
          <p className="text-sm leading-relaxed text-[#5f4a49]">{product.description}</p>
          <div className="mt-auto grid gap-3">
            <SizePicker product={product} size={size} onChange={setSize} />
            <div className="flex items-center justify-between gap-3">
              <p className={`${s.display} text-2xl font-bold text-[#B9646C] tabular-nums`}>{money(price)}</p>
              <AddButton product={product} size={size} compact />
            </div>
          </div>
        </div>
      </article>
    </motion.li>
  );
}

function ProductRow({ product, party, index }: { product: Product; party: Party | null; index: number }) {
  const size = sizeForParty(product, party);
  const option = product.sizes.find((o) => o.id === size)!;
  const fits = fitsParty(product, party);
  return (
    <motion.li
      initial={{ opacity: 0, x: 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay: index * 0.08 }}
      className={`transition-[opacity,filter] duration-300 ${fits ? "" : s.dim}`}
    >
      <article className={`${s.paperCard} rounded-[1.5rem] p-5 sm:p-6`} aria-label={fullName(product)}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className={`${s.label} text-[0.6rem] text-[#A87A22]`}>Sabor {String(index + 1).padStart(2, "0")}</p>
            <h3 className={`${s.display} mt-1 text-2xl font-bold leading-snug`}>{product.name}</h3>
          </div>
          <p className={`${s.display} shrink-0 text-2xl font-bold text-[#B9646C] tabular-nums`}>{money(option.price)}</p>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#5f4a49]">{product.description}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#7A6563]">{product.extra ?? `${capitalize(option.serves)}.`}</p>
          <AddButton product={product} size={size} compact />
        </div>
      </article>
    </motion.li>
  );
}

/* ---------- como encomendar ---------- */

const STEPS: { icon: ReactNode; title: string; text: ReactNode }[] = [
  { icon: <ShoppingBag className="w-5 h-5" />, title: "Escolha os doces", text: "Ponha na sacola os sabores e tamanhos da sua ceia." },
  { icon: <MessageCircle className="w-5 h-5" />, title: "Mande no WhatsApp", text: <>A encomenda vai escrita para o WhatsApp {STORE.phoneLabel}. A Vannylle confirma a data.</> },
  { icon: <CreditCard className="w-5 h-5" />, title: "Pague na entrega", text: "PIX, débito ou crédito, na retirada ou na entrega." },
  { icon: <MapPin className="w-5 h-5" />, title: "Retire ou receba", text: `Retirada em ${STORE.city}, no horário combinado. Entrega sob consulta, com taxa conforme a região.` },
];

function HowToOrder() {
  return (
    <section id="encomendar" aria-labelledby="encomendar-titulo" className="scroll-mt-20 relative py-16 lg:py-20">
      <div className={`${s.wash} absolute inset-0 opacity-40`} aria-hidden="true" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center">
          <p className={`${s.script} text-5xl sm:text-6xl text-[#D9888E]`} aria-hidden="true">encomendar</p>
          <h2 id="encomendar-titulo" className={`${s.display} -mt-1 text-3xl sm:text-4xl font-bold uppercase tracking-[0.12em]`}>Como encomendar</h2>
          <p className="mt-3 inline-flex items-center gap-2 text-[#5f4a49]">
            <CalendarHeart className="w-4 h-4 text-[#D9888E]" aria-hidden="true" />
            <span><DeadlineText /></span>
          </p>
        </div>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className={`${s.paperCard} rounded-[1.5rem] p-6`}
            >
              <span className="flex items-center justify-between">
                <span className="grid place-items-center w-11 h-11 rounded-full bg-[#D9888E] text-white" aria-hidden="true">{step.icon}</span>
                <span className={`${s.script} text-5xl text-[#E3AA41]`} aria-hidden="true">{i + 1}</span>
              </span>
              <h3 className={`${s.display} mt-4 text-xl font-bold`}>{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5f4a49]">{step.text}</p>
            </motion.li>
          ))}
        </ol>

        <div className="mt-12 grid gap-4 md:grid-cols-3">
          <InfoCard title="Encomendas" icon={<CalendarHeart className="w-5 h-5" />}>
            Nossa produção é artesanal e as vagas são limitadas. Encomende com antecedência para garantir sua data.
          </InfoCard>
          <InfoCard title="Consumo" icon={<Gift className="w-5 h-5" />}>
            Produtos artesanais, com validade de até 7 dias. Recomendamos recebê-los próximo à data de consumo.
          </InfoCard>
          <InfoCard title="Conservação" icon={<Snowflake className="w-5 h-5" />}>
            Tudo na geladeira. Travessas, taças, tortas e pudim: até 5 dias (com frutas, 3). Chocotone: até 6 dias, refrigerado.
          </InfoCard>
        </div>
      </div>
    </section>
  );
}

function InfoCard({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-[1.5rem] border border-[#E3AA41]/45 bg-[#FFFDF9]/90 p-6">
      <p className={`${s.label} flex items-center gap-2 text-[#A87A22]`}>
        <span aria-hidden="true">{icon}</span>
        {title}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-[#5f4a49]">{children}</p>
    </div>
  );
}

function Closing() {
  return (
    <section aria-label="Mensagem de Natal" className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 lg:py-24 text-center">
      <div className="relative mx-auto w-56 sm:w-64">
        <div className={`${s.blob} absolute -inset-8`} aria-hidden="true" />
        <Image src={img("casinha")} alt="" width={577} height={640} className="relative w-full h-auto" aria-hidden="true" />
      </div>
      <p className={`${s.display} mt-8 mx-auto max-w-2xl text-2xl sm:text-3xl italic leading-snug`}>
        Que o seu Natal seja doce, especial e cheio de momentos felizes!
      </p>
      <p className="mt-6 text-sm text-[#7A6563]">Atenciosamente,</p>
      <p className={`${s.script} text-5xl sm:text-6xl text-[#D9888E]`}>Vannylle Doces</p>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative border-t border-[#D9888E]/30 bg-[#FFFDF9]/80">
      <div className={`${s.garland} h-10 -mt-5`} aria-hidden="true" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid gap-8 sm:grid-cols-[auto_1fr] items-center">
        <Image src={img("logo")} alt={STORE.name} width={96} height={96} className="rounded-full" />
        <div className="grid gap-2 text-sm text-[#5f4a49]">
          <p className="flex items-center gap-2"><MessageCircle className="w-4 h-4 text-[#D9888E]" aria-hidden="true" />Encomendas pelo WhatsApp {STORE.phoneLabel}</p>
          <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-[#D9888E]" aria-hidden="true" />Retirada em {STORE.city}, no horário combinado</p>
          <p className="flex items-center gap-2"><Truck className="w-4 h-4 text-[#D9888E]" aria-hidden="true" />Entregas sob consulta, com taxa conforme a região</p>
          <p className="mt-3 text-xs text-[#7A6563]">
            © {CURRENT_YEAR} {STORE.name}{IS_DEMO ? " · Demonstração do cardápio online" : ""} · Cardápio online feito pela NexuSync
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ---------- sacola ---------- */

const EMPTY_CHECKOUT: Checkout = { name: "", receive: null, address: "", date: "", payment: null, note: "" };
const PAYMENTS: Payment[] = ["PIX", "Débito", "Crédito"];

function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const items = useCart();
  const lines = cartLines(items);
  const total = cartTotal(lines);
  const [form, setForm] = useState<Checkout>(EMPTY_CHECKOUT);
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const errors = checkoutErrors(form);
  const show = (key: keyof typeof errors) => (tried ? errors[key] : undefined);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const patch = (next: Partial<Checkout>) => setForm((f) => ({ ...f, ...next }));

  function send() {
    setTried(true);
    const first = (["name", "receive", "address", "payment"] as const).find((k) => errors[k]);
    if (first) {
      const target = { name: "van-nome", receive: "van-receber", address: "van-endereco", payment: "van-pagamento" }[first];
      (document.getElementById(target) ?? document.querySelector<HTMLElement>(`[name="${target}"]`))?.focus();
      return;
    }
    if (!lines.length) return;
    const url = whatsappLink(orderMessage(lines, form));
    const win = window.open(url, "_blank", "noopener,noreferrer");
    setSent(win ? "ok" : url);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Fechar a sacola" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-[#3A2A2B]/45" />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="sacola-titulo"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 280 }}
            className={`${s.root} absolute right-0 top-0 h-full w-full max-w-md flex flex-col shadow-2xl`}
          >
            <div className="flex items-center justify-between gap-3 px-5 h-16 border-b border-[#D9888E]/25">
              <h2 id="sacola-titulo" className={`${s.display} text-2xl font-bold`}>Sua encomenda</h2>
              <button ref={closeRef} type="button" onClick={onClose} aria-label="Fechar" className={s.roundBtn}>
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="h-2 bg-gradient-to-r from-[#D9888E] via-[#E3AA41] to-[#D57C9D]" aria-hidden="true" />

            <div className="flex-1 overflow-y-auto px-5 py-5">
              {!lines.length ? (
                <div className="text-center py-10">
                  <Image src={img("presente")} alt="" width={140} height={150} className={`${s.float} mx-auto w-28 h-auto`} aria-hidden="true" />
                  <p className={`${s.display} mt-6 text-xl font-bold`}>A sacola está vazia</p>
                  <p className="mt-2 text-sm text-[#7A6563]">Escolha os doces da ceia e eles aparecem aqui.</p>
                  <button type="button" onClick={onClose} className={`${s.btnCoral} mt-6 inline-flex items-center gap-2 rounded-full px-5 h-11 font-semibold`}>
                    Ver os doces <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <>
                  <ul className="grid gap-3">
                    {lines.map(({ product, size, qty }) => (
                      <li key={`${product.id}-${size.id}`} className={`${s.paperCard} rounded-2xl p-3 flex gap-3`}>
                        <div className="relative w-16 h-16 shrink-0 rounded-xl overflow-hidden bg-[#F6ECE6]">
                          <Image
                            src={product.photo ?? (product.category === "chocotones" ? img("chocotone-fatia") : product.category === "tacas" ? img("taca") : product.art ?? img("presente"))}
                            alt=""
                            fill
                            sizes="64px"
                            className={product.photo || product.category === "chocotones" || product.category === "tacas" ? "object-cover" : "object-contain p-2"}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold leading-snug">{fullName(product)}</p>
                          <p className="text-xs text-[#7A6563]">{sizeText(size)}</p>
                          <div className="mt-2 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1" role="group" aria-label={`Quantidade de ${fullName(product)}`}>
                              <button type="button" onClick={() => setQty(product.id, size.id, qty - 1)} aria-label="Tirar um" className="grid place-items-center w-8 h-8 rounded-full border border-[#D9888E]/50 hover:bg-[#D9888E] hover:text-white">
                                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <span className="w-7 text-center text-sm font-semibold tabular-nums">{qty}</span>
                              <button type="button" disabled={qty >= MAX_QTY} onClick={() => setQty(product.id, size.id, qty + 1)} aria-label="Pôr mais um" className="grid place-items-center w-8 h-8 rounded-full border border-[#D9888E]/50 hover:bg-[#D9888E] hover:text-white disabled:opacity-40">
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                            <p className="font-semibold tabular-nums">{money(size.price * qty)}</p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex items-center justify-between">
                    <button type="button" onClick={clearCart} className="text-xs text-[#7A6563] underline underline-offset-4 hover:text-[#8E191F]">Esvaziar a sacola</button>
                    <p className="text-sm">Total dos doces <strong className={`${s.display} ml-2 text-xl text-[#B9646C] tabular-nums`}>{money(total)}</strong></p>
                  </div>

                  <form className="mt-6 grid gap-4" onSubmit={(e) => { e.preventDefault(); send(); }} noValidate>
                    <Field label="Seu nome" error={show("name")} id="van-nome">
                      <input id="van-nome" className={s.field} value={form.name} maxLength={60} autoComplete="name" aria-invalid={Boolean(show("name"))} onChange={(e) => patch({ name: e.target.value })} />
                    </Field>

                    <fieldset>
                      <legend className="text-sm font-semibold mb-2">Como quer receber?</legend>
                      <div className="grid grid-cols-2 gap-2">
                        {([["retirada", `Retirar em ${STORE.city}`], ["entrega", "Entrega (sob consulta)"]] as const).map(([id, label]) => (
                          <label key={id} className={`${s.seg} rounded-xl px-3 py-2.5 text-sm font-semibold cursor-pointer has-[:checked]:bg-[#D9888E] has-[:checked]:text-white has-[:checked]:border-[#D9888E] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#8E191F]`}>
                            <input type="radio" name="van-receber" className="sr-only" checked={form.receive === id} onChange={() => patch({ receive: id })} />
                            {label}
                          </label>
                        ))}
                      </div>
                      {show("receive") && <p className="mt-1 text-xs text-[#8E191F]">{show("receive")}</p>}
                    </fieldset>

                    {form.receive === "entrega" && (
                      <Field label="Endereço da entrega" error={show("address")} id="van-endereco" hint="A taxa é calculada conforme a região.">
                        <input id="van-endereco" className={s.field} value={form.address} maxLength={140} autoComplete="street-address" aria-invalid={Boolean(show("address"))} onChange={(e) => patch({ address: e.target.value })} />
                      </Field>
                    )}

                    <Field label="Para qual dia? (opcional)" id="van-data">
                      <input id="van-data" type="date" className={s.field} value={form.date} min="2026-12-01" max="2026-12-31" onChange={(e) => patch({ date: e.target.value })} />
                    </Field>

                    <fieldset>
                      <legend className="text-sm font-semibold mb-2">Pagamento na {form.receive === "entrega" ? "entrega" : "retirada"}</legend>
                      <div className="grid grid-cols-3 gap-2">
                        {PAYMENTS.map((p) => (
                          <label key={p} className={`${s.seg} rounded-xl px-3 py-2.5 text-center text-sm font-semibold cursor-pointer has-[:checked]:bg-[#D9888E] has-[:checked]:text-white has-[:checked]:border-[#D9888E] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#8E191F]`}>
                            <input type="radio" name="van-pagamento" className="sr-only" checked={form.payment === p} onChange={() => patch({ payment: p })} />
                            {p}
                          </label>
                        ))}
                      </div>
                      {show("payment") && <p className="mt-1 text-xs text-[#8E191F]">{show("payment")}</p>}
                    </fieldset>

                    <Field label="Observação (opcional)" id="van-obs">
                      <textarea id="van-obs" className={`${s.field} min-h-20`} value={form.note} maxLength={200} onChange={(e) => patch({ note: e.target.value })} />
                    </Field>

                    <button type="submit" className={`${s.btnCoral} mt-1 inline-flex items-center justify-center gap-2 rounded-full h-12 font-semibold`}>
                      <MessageCircle className="w-5 h-5" aria-hidden="true" />
                      Enviar encomenda no WhatsApp
                    </button>
                    <p className="text-xs text-[#7A6563] text-center" aria-live="polite">
                      {sent === "ok"
                        ? "A conversa abriu com a encomenda escrita. É só tocar em enviar."
                        : sent
                          ? <>O navegador bloqueou a nova aba. <a href={sent} target="_blank" rel="noopener noreferrer" className="underline">Abrir o WhatsApp com a encomenda</a>.</>
                          : IS_DEMO
                            ? "Demonstração: a mensagem de teste vai para o WhatsApp da NexuSync."
                            : `A mensagem vai pronta para ${STORE.phoneLabel}. A Vannylle confirma a data por lá.`}
                    </p>
                  </form>
                </>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, id, error, hint, children }: { label: string; id: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold mb-1.5">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-[#7A6563]">{hint}</p>}
      {error && <p className="mt-1 text-xs text-[#8E191F]">{error}</p>}
    </div>
  );
}
