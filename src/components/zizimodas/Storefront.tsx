"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Heart, MessageCircle, Ruler, ShoppingBag, Sparkles } from "lucide-react";
import {
  CATEGORIES, CATEGORY_LABELS, IS_DEMO, ONE_SIZE, SIZE_GUIDE, STORE,
  categoryPath, coverOf, fitsSize, isVector, photosFor, priceLabel, productPath, sizeFor,
  type Category, type Product,
} from "./catalog";
import { useCatalog, useCategories } from "./catalog-context";
import { ZiziMark, ZiziShell } from "./ZiziShell";
import s from "./zizi.module.css";

type Sort = "destaques" | "menor" | "maior";

const sortProducts = (list: Product[], sort: Sort) => {
  if (sort === "destaques") return list;
  // Sem preço vai para o fim nas duas ordens.
  const value = (p: Product) => p.price ?? (sort === "menor" ? Infinity : -Infinity);
  return [...list].sort((a, b) => (sort === "menor" ? value(a) - value(b) : value(b) - value(a)));
};

const guideRow = (size: string) => SIZE_GUIDE.find((row) => row.size === size) ?? null;

/** A página inicial da loja. */
export function Storefront() {
  const [size, setSize] = useState("");
  return (
    <ZiziShell>
      <Hero />
      <Stories />
      <Lookbook />
      <section id="vitrine" aria-labelledby="vitrine-titulo" className="scroll-mt-32 max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className={`${s.label} text-[#8C2A3C]`}>Novidades da semana</p>
            <h2 id="vitrine-titulo" className={`${s.display} text-4xl sm:text-6xl font-bold mt-2`}>
              A arara <em className="text-[#8C2A3C]">inteira</em>
            </h2>
          </div>
          <p className="text-[#6B5257] max-w-sm">Toque na peça para ver as cores, os tamanhos e a ficha. Escolheu? Vai para a sacola.</p>
        </div>
        <ProductGrid size={size} onSize={setSize} />
      </section>
      <Editorial />
      <SizeFinder onPick={setSize} />
      <HowToBuy />
    </ZiziShell>
  );
}

/** Página de uma categoria: mesma grade, já filtrada. */
export function CategoryView({ category }: { category: Category }) {
  const [size, setSize] = useState("");
  const categories = useCategories();
  const info = CATEGORIES.find((c) => c.slug === category)!;
  return (
    <ZiziShell>
      <section aria-labelledby="categoria-titulo" className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <nav aria-label="Caminho" className="text-sm text-[#6B5257]">
          <Link href={STORE.path} className="hover:text-[#8C2A3C] underline-offset-4 hover:underline">Início</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{info.label}</span>
        </nav>
        <h1 id="categoria-titulo" className={`${s.display} text-5xl sm:text-7xl font-bold italic mt-4`}>{info.label}</h1>
        <p className="mt-2 text-[#6B5257]">{info.blurb}</p>
        <ul className={`${s.scrollRow} mt-6 flex gap-2 overflow-x-auto pb-1`} aria-label="Outras categorias">
          {categories.filter((c) => c.slug !== category).map((c) => (
            <li key={c.slug} className="shrink-0">
              <Link href={categoryPath(c.slug)} className={s.pill}>{c.label}</Link>
            </li>
          ))}
        </ul>
        <ProductGrid category={category} size={size} onSize={setSize} />
      </section>
      <HowToBuy />
    </ZiziShell>
  );
}

/* ---------------------------------------------------------------- abertura */

const HERO_MS = 4500;

function Hero() {
  const catalog = useCatalog();
  const reduce = useReducedMotion();
  const featured = catalog.slice(0, 6);
  const [index, setIndex] = useState(0);
  const main = featured[index % Math.max(featured.length, 1)];
  const side = [featured[(index + 1) % featured.length], featured[(index + 2) % featured.length]];

  useEffect(() => {
    if (reduce || featured.length < 2) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % featured.length), HERO_MS);
    return () => clearTimeout(id);
  }, [index, reduce, featured.length]);

  return (
    <section className={`${s.heroBg} relative overflow-hidden`} aria-labelledby="hero-titulo">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 md:pt-16 md:pb-24 grid gap-12 md:grid-cols-[1fr_1.05fr] items-center">
        <div className="min-w-0">
          <p className={`${s.label} inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-[#8C2A3C]`}>
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" /> Coleção de verão
          </p>
          <h1 id="hero-titulo" className={`${s.display} mt-6 text-[3.4rem] sm:text-7xl lg:text-[6.2rem] font-bold leading-[0.95]`}>
            Aqui você <em className="text-[#8C2A3C]">veste</em>
            <br />e <em className="text-[#8C2A3C]">presenteia</em>
          </h1>
          <p className="mt-6 text-lg text-[#6B5257] max-w-md leading-relaxed">
            Conjuntos, alfaiataria, vestidos e croppeds escolhidos a dedo. Veja a peça de perto, escolha a cor e o tamanho e mande o pedido pelo WhatsApp.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#vitrine" className={`${s.btnWine} group`}>
              Ver a arara
              <span className={s.btnDot}><ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
            </Link>
            <Link href="#looks" className={s.btnGhost}>Looks da semana</Link>
          </div>
          <dl className="mt-10 flex gap-6 sm:gap-8 text-sm">
            <div>
              <dt className="text-[#6B5257]">Peças</dt>
              <dd className={`${s.display} text-2xl sm:text-3xl font-bold`}>{catalog.length}</dd>
            </div>
            <div>
              <dt className="text-[#6B5257]">Tamanhos</dt>
              <dd className={`${s.display} text-2xl sm:text-3xl font-bold whitespace-nowrap`}>PP ao GG</dd>
            </div>
            <div>
              <dt className="text-[#6B5257]">Pedido</dt>
              <dd className={`${s.display} text-2xl sm:text-3xl font-bold italic text-[#8C2A3C]`}>WhatsApp</dd>
            </div>
          </dl>
        </div>

        {main && (
          <div className="relative min-w-0 mx-auto w-full max-w-[34rem]">
            <Link
              href={productPath(main.slug)}
              className={`${s.arch} relative block aspect-[4/5] w-[78%] ml-auto bg-[#F6E1DE] shadow-[0_40px_70px_-35px_rgba(108,31,46,0.55)]`}
            >
              <AnimatePresence initial={false}>
                <motion.span
                  key={main.slug}
                  className="absolute inset-0"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: [0.2, 0.7, 0.2, 1] }}
                >
                  <Image src={coverOf(main)} alt={main.name} fill priority sizes="(min-width: 768px) 420px, 78vw" className="object-cover" />
                </motion.span>
              </AnimatePresence>
              <span className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#2A1A1F]/60 to-transparent" aria-hidden="true" />
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={main.slug}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="absolute left-[12%] right-5 bottom-5 text-white"
                >
                  <span className={`${s.label} block text-[#F6E1DE]`}>{CATEGORY_LABELS[main.category]}</span>
                  <span className={`${s.display} block text-2xl font-bold leading-tight`}>{main.name}</span>
                  <span className="block text-sm font-semibold mt-1">{priceLabel(main.price)}</span>
                </motion.span>
              </AnimatePresence>
            </Link>

            {side.map((p, i) =>
              p ? (
                <motion.div
                  key={`${i}-${p.slug}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.15 * i }}
                  className={`absolute ${i === 0 ? "left-0 top-[10%] w-[34%] -rotate-3" : "left-[2%] bottom-[-5%] w-[26%] rotate-2"}`}
                >
                  <Link href={productPath(p.slug)} className="relative block aspect-[4/5] overflow-hidden rounded-2xl border-[5px] border-white shadow-xl" aria-label={p.name}>
                    <Image src={coverOf(p)} alt="" fill sizes="180px" className="object-cover" />
                  </Link>
                </motion.div>
              ) : null,
            )}

            <div className="absolute -right-2 -top-6 sm:-right-6 w-24 h-24 sm:w-28 sm:h-28" aria-hidden="true">
              <svg viewBox="0 0 100 100" className={`${s.spin} absolute inset-0 w-full h-full`}>
                <defs>
                  <path id="zz-ring" d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0" />
                </defs>
                <circle cx="50" cy="50" r="49" fill="#fff" />
                <text fontSize="9.5" letterSpacing="2.6" fill="#8C2A3C" fontWeight="600" style={{ fontFamily: "var(--font-zizi-text), sans-serif" }}>
                  <textPath href="#zz-ring">NOVIDADES • ZIZI MODAS • PRESENTES • </textPath>
                </text>
              </svg>
              <ZiziMark className="absolute inset-[24%] w-[52%] h-[52%]" />
            </div>

            {featured.length > 1 && (
              <div className="absolute -bottom-10 right-0 flex gap-1.5" role="group" aria-label="Escolher a peça em destaque">
                {featured.map((p, i) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-pressed={i === index}
                    aria-label={`Mostrar ${p.name}`}
                    className="h-1.5 w-6 rounded-full bg-[#2A1A1F]/20 transition-all aria-pressed:w-10 aria-pressed:bg-[#8C2A3C]"
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className={`${s.marquee} border-y border-[#2A1A1F]/10 bg-white/60 py-3`} aria-hidden="true">
        {[0, 1].map((copy) => (
          <ul key={copy} className={s.marqueeRow}>
            {["Conjuntos", "Alfaiataria", "Vestidos", "Croppeds", "Tricô", "Laise", "Poá", "Presentes"].map((w) => (
              <li key={w} className="flex items-center gap-6 pr-6">
                <span className={`${s.display} text-2xl italic whitespace-nowrap`}>{w}</span>
                <Heart className="w-3.5 h-3.5 fill-[#E8A3A8] text-[#E8A3A8]" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- destaques (como no Instagram) */

function Stories() {
  const catalog = useCatalog();
  const categories = useCategories();
  return (
    <section aria-labelledby="categorias-titulo" className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
      <h2 id="categorias-titulo" className="sr-only">Categorias</h2>
      <ul className={`${s.scrollRow} flex gap-5 sm:gap-8 overflow-x-auto pb-2 sm:justify-center`}>
        {categories.map((c) => {
          const items = catalog.filter((p) => p.category === c.slug);
          const cover = coverOf(items[0]);
          return (
            <li key={c.slug} className="shrink-0">
              <Link href={categoryPath(c.slug)} className="group flex flex-col items-center gap-2 w-[5.5rem] sm:w-24">
                <span className={`${s.storyRing} block p-[3px] rounded-full transition-transform group-hover:scale-105`}>
                  <span className="relative block w-20 h-20 sm:w-[5.5rem] sm:h-[5.5rem] rounded-full overflow-hidden border-[3px] border-[#FBF1EF] bg-[#F6E1DE]">
                    {cover && <Image src={cover} alt="" fill sizes="96px" unoptimized={isVector(cover)} className="object-cover" />}
                  </span>
                </span>
                <span className="text-center text-xs sm:text-sm font-medium leading-tight group-hover:text-[#8C2A3C]">{c.label}</span>
                <span className="sr-only">, {items.length} {items.length === 1 ? "peça" : "peças"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------- looks da semana */

function Lookbook() {
  const catalog = useCatalog();
  const looks = catalog.filter((p) => p.category === "conjuntos" || p.category === "alfaiataria");
  const rowRef = useRef<HTMLUListElement>(null);
  if (looks.length < 2) return null;

  const scroll = (dir: number) => {
    const row = rowRef.current;
    if (!row) return;
    const card = row.querySelector("li");
    row.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 16), behavior: "smooth" });
  };

  return (
    <section id="looks" aria-labelledby="looks-titulo" className="scroll-mt-32 pt-16 sm:pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-end justify-between gap-4">
        <div>
          <p className={`${s.label} text-[#8C2A3C]`}>Look pronto</p>
          <h2 id="looks-titulo" className={`${s.display} text-4xl sm:text-6xl font-bold mt-2`}>
            Looks da <em className="text-[#8C2A3C]">semana</em>
          </h2>
        </div>
        <div className="flex gap-2 shrink-0">
          <button type="button" onClick={() => scroll(-1)} aria-label="Looks anteriores" className={s.roundBtn}>
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scroll(1)} aria-label="Próximos looks" className={s.roundBtn}>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul
        ref={rowRef}
        className={`${s.scrollRow} mt-8 flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-4 sm:scroll-px-6 px-4 sm:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] pb-2`}
      >
        {looks.map((p, i) => (
          <li key={p.slug} className="snap-start shrink-0 w-[72vw] sm:w-[22rem]">
            <Link href={productPath(p.slug)} className={`${s.look} group relative block aspect-[3/4] overflow-hidden rounded-[28px]`}>
              <Image src={coverOf(p)} alt="" fill sizes="(min-width: 640px) 352px, 72vw" className={`${s.lookImg} object-cover`} />
              <span className="absolute inset-0 bg-gradient-to-t from-[#2A1A1F]/75 via-transparent to-transparent" aria-hidden="true" />
              <span className={`${s.display} absolute top-4 left-5 text-5xl font-bold italic text-white/90`} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="absolute inset-x-5 bottom-5 text-white">
                <span className={`${s.display} block text-2xl font-bold leading-tight`}>{p.name}</span>
                <span className="mt-2 flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold">{priceLabel(p.price)}</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#2A1A1F] px-3 py-1.5 text-xs font-semibold transition-colors group-hover:bg-[#E8A3A8]">
                    Ver o look <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------------------------------------------------------- faixa editorial */

function Editorial() {
  const catalog = useCatalog();
  const picks = catalog.filter((p) => p.category === "vestidos" || p.category === "croppeds-e-blusas").slice(0, 3);
  return (
    <section aria-labelledby="editorial-titulo" className="mt-24 bg-[#8C2A3C] text-[#FBF1EF] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 grid gap-12 md:grid-cols-[1.1fr_1fr] items-center">
        <div>
          <p className={`${s.label} text-[#F6E1DE]`}>{STORE.instagramHandle}</p>
          <h2 id="editorial-titulo" className={`${s.display} mt-3 text-5xl sm:text-7xl font-bold leading-[0.95]`}>
            Do essencial <br />ao <em className="text-[#F6C9CD]">magnífico.</em>
          </h2>
          <p className="mt-6 max-w-md text-[#F6E1DE] leading-relaxed">
            Toda semana chega peça nova na loja e aparece primeiro no nosso Instagram. Segue a gente para ver os provadores e as novidades antes de todo mundo.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={STORE.instagram} target="_blank" rel="noopener noreferrer" className={`${s.btnLight} group`}>
              Seguir {STORE.instagramHandle}
              <span className={s.btnDot}><ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>
        </div>
        <div className="relative h-[22rem] sm:h-[26rem]" aria-hidden="true">
          {picks.map((p, i) => (
            <Link
              key={p.slug}
              href={productPath(p.slug)}
              tabIndex={-1}
              className={`absolute block w-[46%] aspect-[4/5] overflow-hidden rounded-2xl border-[6px] border-[#FBF1EF] shadow-2xl transition-transform duration-500 hover:z-10 hover:scale-105 ${
                ["left-0 top-6 -rotate-6", "left-[27%] top-0 z-[1] rotate-1", "right-0 top-10 rotate-6"][i]
              }`}
            >
              <Image src={coverOf(p)} alt="" fill sizes="240px" className="object-cover" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- tamanho */

const MEASURES = [
  { key: "bust", label: "Busto", hint: "Na parte mais cheia do peito" },
  { key: "waist", label: "Cintura", hint: "Na parte mais fina, acima do umbigo" },
  { key: "hips", label: "Quadril", hint: "Na parte mais larga do bumbum" },
] as const;

function SizeFinder({ onPick }: { onPick: (size: string) => void }) {
  const [values, setValues] = useState({ bust: "", waist: "", hips: "" });
  const nums = { bust: Number(values.bust), waist: Number(values.waist), hips: Number(values.hips) };
  const complete = MEASURES.every((m) => values[m.key] !== "" && nums[m.key] >= 50 && nums[m.key] <= 160);
  const result = complete ? sizeFor(nums) : null;

  return (
    <section id="meu-tamanho" aria-labelledby="tamanho-titulo" className="scroll-mt-32 max-w-7xl mx-auto px-4 sm:px-6 pt-24">
      <div className={`${s.dots} rounded-[32px] bg-[#F6E1DE] p-6 sm:p-10 lg:p-12 grid gap-10 lg:grid-cols-[1fr_1.2fr] items-center`}>
        <div>
          <p className={`${s.label} text-[#8C2A3C]`}>Provador sem fila</p>
          <h2 id="tamanho-titulo" className={`${s.display} text-4xl sm:text-5xl font-bold mt-2`}>
            Qual é o <em className="text-[#8C2A3C]">meu</em> tamanho?
          </h2>
          <p className="mt-4 text-[#6B5257] leading-relaxed max-w-md">
            Pegue uma fita métrica, meça por cima de uma roupa fina e escreva em centímetros. A gente mostra o seu tamanho e filtra as peças que servem.
          </p>
          <ul className="mt-6 space-y-2 text-sm text-[#6B5257]">
            {MEASURES.map((m) => (
              <li key={m.key} className="flex gap-2">
                <Ruler className="w-4 h-4 mt-0.5 text-[#8C2A3C] shrink-0" aria-hidden="true" />
                <span><strong className="text-[#2A1A1F]">{m.label}:</strong> {m.hint.toLowerCase()}.</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-[0_30px_60px_-40px_rgba(108,31,46,0.6)]">
          <div className="grid grid-cols-3 gap-3">
            {MEASURES.map((m) => (
              <div key={m.key}>
                <label htmlFor={`medida-${m.key}`} className="block text-sm font-semibold mb-1">{m.label}</label>
                <div className="relative">
                  <input
                    id={`medida-${m.key}`}
                    type="number"
                    inputMode="numeric"
                    min={50}
                    max={160}
                    placeholder="—"
                    value={values[m.key]}
                    onChange={(e) => setValues((v) => ({ ...v, [m.key]: e.target.value.slice(0, 3) }))}
                    className="w-full rounded-xl border border-[#2A1A1F]/20 bg-[#FBF1EF] px-3 py-3 pr-9 text-lg font-semibold focus:outline-none focus:border-[#8C2A3C] focus:bg-white"
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#6B5257]">cm</span>
                </div>
              </div>
            ))}
          </div>

          <div aria-live="polite" className="mt-6 min-h-24">
            {result ? (
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#FBF1EF] p-5">
                <div>
                  <p className="text-sm text-[#6B5257]">Seu tamanho</p>
                  <p className={`${s.display} text-5xl font-bold text-[#8C2A3C]`}>
                    {result.size} <span className="text-2xl text-[#2A1A1F]">· {result.number}</span>
                  </p>
                  <p className="text-xs text-[#6B5257] mt-1">Letra em blusas e vestidos; número em jeans e alfaiataria.</p>
                </div>
                <a href="#vitrine" onClick={() => onPick(result.size)} className={`${s.btnWine} group`}>
                  Ver peças no {result.size}
                  <span className={s.btnDot}><ArrowRight className="w-4 h-4" aria-hidden="true" /></span>
                </a>
              </div>
            ) : complete ? (
              <p className="rounded-2xl bg-[#FBF1EF] p-5 text-sm">
                Suas medidas ficaram fora da nossa tabela. Chame a loja no WhatsApp que a gente indica a peça certa.
              </p>
            ) : (
              <p className="text-sm text-[#6B5257]">Preencha as três medidas para ver o resultado.</p>
            )}
          </div>

          <details className="mt-4 text-sm">
            <summary className="cursor-pointer font-semibold hover:text-[#8C2A3C]">Ver a tabela de medidas</summary>
            <SizeTable />
          </details>
        </div>
      </div>
    </section>
  );
}

/** Tabela de medidas do corpo por tamanho. */
export function SizeTable() {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full text-sm text-left border-collapse">
        <caption className="sr-only">Medidas do corpo em centímetros por tamanho</caption>
        <thead>
          <tr className="border-b border-[#2A1A1F]/20">
            <th scope="col" className="py-2 pr-3 font-semibold">Tamanho</th>
            <th scope="col" className="py-2 pr-3 font-semibold">Busto</th>
            <th scope="col" className="py-2 pr-3 font-semibold">Cintura</th>
            <th scope="col" className="py-2 font-semibold">Quadril</th>
          </tr>
        </thead>
        <tbody>
          {SIZE_GUIDE.map((row) => (
            <tr key={row.size} className="border-b border-[#2A1A1F]/10">
              <th scope="row" className="py-2 pr-3 font-semibold">{row.size} <span className="font-normal text-[#6B5257]">({row.number})</span></th>
              <td className="py-2 pr-3">{row.bust[0]}–{row.bust[1]}</td>
              <td className="py-2 pr-3">{row.waist[0]}–{row.waist[1]}</td>
              <td className="py-2">{row.hips[0]}–{row.hips[1]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {IS_DEMO && <p className="mt-2 text-xs text-[#6B5257]">Tabela de exemplo: a loja troca pelas medidas da modelagem dela.</p>}
    </div>
  );
}

/* ---------------------------------------------------------------- grade */

export function ProductGrid({ category, size, onSize }: { category?: Category; size: string; onSize: (size: string) => void }) {
  const catalog = useCatalog();
  const categories = useCategories();
  const id = useId();
  const [filter, setFilter] = useState<Category | "">("");
  const [sort, setSort] = useState<Sort>("destaques");
  const active = category ?? filter;
  const list = useMemo(() => {
    const row = guideRow(size);
    const picked = catalog.filter((p) => (!active || p.category === active) && (!size || fitsSize(p, row)));
    return sortProducts(picked, sort);
  }, [catalog, active, size, sort]);

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {!category && (
          <div role="group" aria-label="Filtrar por categoria" className={`${s.scrollRow} flex gap-2 overflow-x-auto pb-1`}>
            {[{ slug: "" as const, label: "Todas" }, ...categories].map((c) => (
              <button key={c.slug || "todas"} type="button" aria-pressed={filter === c.slug} onClick={() => setFilter(c.slug)} className={`${s.pill} shrink-0`}>
                {c.label}
              </button>
            ))}
          </div>
        )}
        <div className="flex gap-3 shrink-0">
          <label htmlFor={`${id}-tam`} className="sr-only">Tamanho</label>
          <select id={`${id}-tam`} value={size} onChange={(e) => onSize(e.target.value)} className={s.select}>
            <option value="">Todos os tamanhos</option>
            {SIZE_GUIDE.map((row) => (
              <option key={row.size} value={row.size}>Tamanho {row.size} ({row.number})</option>
            ))}
          </select>
          <label htmlFor={`${id}-ordem`} className="sr-only">Ordem</label>
          <select id={`${id}-ordem`} value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={s.select}>
            <option value="destaques">Destaques</option>
            <option value="menor">Menor preço</option>
            <option value="maior">Maior preço</option>
          </select>
        </div>
      </div>

      <p className="mt-6 text-sm text-[#6B5257]" aria-live="polite">
        {list.length} {list.length === 1 ? "peça" : "peças"}
        {size && <> no tamanho {size} · <button type="button" onClick={() => onSize("")} className="underline underline-offset-4 hover:text-[#8C2A3C]">ver todos os tamanhos</button></>}
      </p>

      {list.length ? (
        <motion.ul layout className="mt-4 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 sm:gap-x-6 gap-y-10">
          <AnimatePresence initial={false}>
            {list.map((product, i) => (
              <motion.li
                key={product.slug}
                layout
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
              >
                <ProductCard product={product} priority={i < 4} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      ) : (
        <div className="mt-6 rounded-3xl bg-white p-10 text-center">
          <p className="font-semibold">Nenhuma peça com esse filtro agora.</p>
          <button type="button" onClick={() => { onSize(""); setFilter(""); }} className="mt-3 text-sm font-semibold underline underline-offset-4 hover:text-[#8C2A3C]">
            Limpar filtros
          </button>
        </div>
      )}
    </div>
  );
}

/** Card da peça: foto em arco que se aproxima no mouse, bolinhas de cor que trocam a foto (quando a cor tem foto própria), nome e preço. */
export function ProductCard({ product, headingLevel = 3, priority = false }: { product: Product; headingLevel?: 2 | 3; priority?: boolean }) {
  const [color, setColor] = useState(product.colors[0]?.name);
  const photos = photosFor(product, color);
  const [front, back] = [photos[0] ?? coverOf(product), photos[1]];
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const sizes = product.sizes.includes(ONE_SIZE) ? "Tamanho único" : `${product.sizes[0]} ao ${product.sizes.at(-1)}`;
  const ownPhoto = (name: string) => product.photos.some((p) => p.color === name);
  return (
    <article className={`${s.card} group`}>
      <Link href={productPath(product.slug)} className="block" tabIndex={-1} aria-hidden="true">
        <div className={`${s.photoFrame} relative aspect-[4/5] rounded-t-[999px] rounded-b-[22px] overflow-hidden`}>
          <AnimatePresence initial={false}>
            <motion.span key={front} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
              <Image
                src={front}
                alt=""
                fill
                loading={priority ? "eager" : undefined}
                sizes="(min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw"
                unoptimized={isVector(front)}
                className={`${s.cardImg} object-cover ${back ? "group-hover:opacity-0" : ""}`}
              />
            </motion.span>
          </AnimatePresence>
          {back && <Image src={back} alt="" fill sizes="(min-width: 1024px) 23vw, (min-width: 768px) 31vw, 46vw" unoptimized={isVector(back)} className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />}
          {product.badge && (
            <span className={`${s.label} absolute left-1/2 -translate-x-1/2 top-[13%] rounded-full bg-white/95 text-[#8C2A3C] px-3 py-1 whitespace-nowrap shadow-sm`}>{product.badge}</span>
          )}
          <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            <span className="rounded-full bg-white/95 px-3 py-1.5 text-sm font-semibold text-[#2A1A1F] shadow-sm">{priceLabel(product.price)}</span>
            <span className={`${s.cardBag} grid place-items-center w-10 h-10 rounded-full bg-[#8C2A3C] text-white shadow-lg`}>
              <ShoppingBag className="w-4 h-4" />
            </span>
          </span>
        </div>
      </Link>
      <div className="mt-3 px-1">
        <div className="flex items-center justify-between gap-2">
          <p className={`${s.label} text-[#6B5257] truncate`}>{CATEGORY_LABELS[product.category]}</p>
          <p className="text-xs text-[#6B5257] shrink-0">{sizes}</p>
        </div>
        <Heading className={`${s.display} mt-1 text-lg sm:text-xl font-bold leading-snug`}>
          <Link href={productPath(product.slug)} className="hover:text-[#8C2A3C]">{product.name}</Link>
        </Heading>
        <ul className="mt-2 flex flex-wrap items-center gap-1.5" aria-label={`Cores: ${product.colors.map((c) => c.name).join(", ")}`}>
          {product.colors.map((c) =>
            ownPhoto(c.name) ? (
              <li key={c.name}>
                <button
                  type="button"
                  onClick={() => setColor(c.name)}
                  aria-pressed={color === c.name}
                  aria-label={`Ver na cor ${c.name}`}
                  title={c.name}
                  className="block w-5 h-5 rounded-full ring-1 ring-[#2A1A1F]/20 ring-offset-2 ring-offset-[#FBF1EF] aria-pressed:ring-2 aria-pressed:ring-[#8C2A3C]"
                  style={{ background: c.hex }}
                />
              </li>
            ) : (
              <li key={c.name} title={c.name} className="w-4 h-4 rounded-full ring-1 ring-[#2A1A1F]/20" style={{ background: c.hex }} />
            ),
          )}
          {product.colors.length > 1 && <li className="ml-1 text-xs text-[#6B5257]">{product.colors.length} cores</li>}
        </ul>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- como comprar */

function HowToBuy() {
  const steps = [
    { icon: Sparkles, title: "Escolha a peça", text: "Veja as fotos de cada cor e confira a ficha: tecido, comprimento e modelagem." },
    { icon: ShoppingBag, title: "Cor e tamanho na sacola", text: "Na dúvida do tamanho, use o provador sem fila com as suas medidas." },
    { icon: MessageCircle, title: "Pedido pelo WhatsApp", text: "O pedido chega escrito para a loja, que confirma as peças, a entrega e o pagamento." },
  ];
  return (
    <section id="como-comprar" aria-labelledby="comprar-titulo" className="scroll-mt-32 max-w-7xl mx-auto px-4 sm:px-6 pt-24">
      <div className="text-center">
        <p className={`${s.label} text-[#8C2A3C]`}>Simples assim</p>
        <h2 id="comprar-titulo" className={`${s.display} text-4xl sm:text-5xl font-bold mt-2`}>Como comprar</h2>
      </div>
      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.title} className="relative rounded-[28px] bg-white p-7 text-center">
            <span className={`${s.display} absolute top-4 left-6 text-5xl font-bold italic text-[#F6E1DE]`} aria-hidden="true">{i + 1}</span>
            <span className="relative mx-auto grid place-items-center w-14 h-14 rounded-full bg-[#F6E1DE] text-[#8C2A3C]">
              <step.icon className="w-6 h-6" aria-hidden="true" />
            </span>
            <h3 className={`${s.display} relative mt-4 text-2xl font-bold`}>{step.title}</h3>
            <p className="relative mt-2 text-sm text-[#6B5257] leading-relaxed">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
