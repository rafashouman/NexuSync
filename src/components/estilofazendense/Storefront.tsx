"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, MessageCircle, MoveHorizontal, ShoppingCart, Sparkles, Store, Truck, X } from "lucide-react";
import { useShop } from "./EstiloShell";
import { CATEGORY_LABELS, STORE, coverOf, meters, money, photosFor, priceLabel, productPath, type Category, type Product } from "./catalog";
import { useCatalog } from "./catalog-context";
import s from "./estilo.module.css";

type Filter = "todos" | Category;
type Tone = "todas" | "claras" | "madeira" | "escuras";
type Sort = "destaques" | "menor" | "maior";

const TONES: { id: Tone; label: string; swatch: string }[] = [
  { id: "todas", label: "Todas", swatch: "conic-gradient(#F3F1EC 0 33%, #A8714A 0 66%, #3A3D42 0)" },
  { id: "claras", label: "Claras", swatch: "#F3F1EC" },
  { id: "madeira", label: "Madeira", swatch: "#A8714A" },
  { id: "escuras", label: "Escuras", swatch: "#3A3D42" },
];

/** Tom de uma cor pelo nome que a loja usa no painel. */
function toneOf(name: string): Exclude<Tone, "todas"> {
  const n = name.toLowerCase();
  if (/freij|madeira|carvalho|nogueira|amadeirad/.test(n)) return "madeira";
  if (/grafite|preto|cinza|chumbo/.test(n)) return "escuras";
  return "claras";
}

const SPOTLIGHT = 6;
const SPOTLIGHT_MS = 6000;

export function Storefront() {
  const catalog = useCatalog();
  const [filter, setFilter] = useState<Filter>("todos");
  const [tone, setTone] = useState<Tone>("todas");
  const [sort, setSort] = useState<Sort>("destaques");
  const [wall, setWall] = useState<number | null>(null);

  const matches = (p: Product) =>
    (filter === "todos" || p.category === filter) &&
    (tone === "todas" || p.colors.some((c) => toneOf(c.name) === tone)) &&
    (wall === null || p.width === null || p.width <= wall);

  const visible = catalog.filter(matches);
  if (sort !== "destaques") {
    const dir = sort === "menor" ? 1 : -1;
    visible.sort((a, b) => (a.price === null ? 1 : b.price === null ? -1 : (a.price - b.price) * dir));
  }
  const prices = catalog.map((p) => p.price).filter((p): p is number => p !== null);
  const from = prices.length ? Math.min(...prices) : null;
  const big = visible.length > 3;

  function filterByWall(value: number) {
    setWall(value);
    setFilter("todos");
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <>
      <Hero catalog={catalog} from={from} />
      <Ribbon />

      <section id="catalogo" aria-labelledby="catalogo-titulo" className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className={s.eyebrow}>A vitrine completa</p>
            <h2 id="catalogo-titulo" className={`${s.display} mt-2 text-4xl sm:text-6xl font-extrabold uppercase leading-[0.92]`}>
              {catalog.length} móveis esperando a <span className="text-[#B3141A]">sua casa</span>
            </h2>
            <p className="mt-3 text-[#5B544B]">Tudo pronta entrega. Toque no móvel para ver as fotos, as cores e as medidas.</p>
          </div>

          <label className="inline-flex items-center gap-3 self-start lg:self-auto text-sm font-bold">
            Ordenar
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="rounded-full border border-[#1E1C1A]/20 bg-white px-4 py-2.5 font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B3141A]"
            >
              <option value="destaques">Destaques da loja</option>
              <option value="menor">Menor preço</option>
              <option value="maior">Maior preço</option>
            </select>
          </label>
        </div>

        <div className="mt-8 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
          <div role="group" aria-label="Filtrar por tipo de móvel" className="flex flex-wrap gap-2">
            {(["todos", "cozinhas", "armarios"] as const).map((f) => {
              const count = catalog.filter((p) => f === "todos" || p.category === f).length;
              return (
                <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={s.chip}>
                  {f === "todos" ? "Tudo" : CATEGORY_LABELS[f]}
                  <span className={s.chipCount}>{count}</span>
                </button>
              );
            })}
          </div>
          <div role="group" aria-label="Filtrar por cor" className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#5B544B] mr-1">Cor</span>
            {TONES.map((t) => (
              <button key={t.id} type="button" aria-pressed={tone === t.id} onClick={() => setTone(t.id)} className={s.chip}>
                <span className="w-4 h-4 rounded-full ring-1 ring-[#1E1C1A]/25" style={{ background: t.swatch }} aria-hidden="true" />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-5 min-h-6 text-sm text-[#5B544B]" role="status">
          {visible.length} {visible.length === 1 ? "móvel" : "móveis"}
          {wall !== null && (
            <span className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-[#1E1C1A] text-white pl-3 pr-1 py-0.5 text-xs font-bold">
              Cabem em {meters(wall)}
              <button type="button" onClick={() => setWall(null)} aria-label="Tirar o filtro da parede" className="grid place-items-center w-5 h-5 rounded-full hover:bg-[#B3141A]">
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </span>
          )}
        </p>

        {visible.length === 0 && (
          <div className="mt-6 rounded-3xl bg-white p-8 text-[#5B544B] shadow-sm">
            {catalog.length === 0 ? "A loja está atualizando o catálogo. Chame no WhatsApp para saber o que tem pronta entrega." : "Nenhum móvel com esses filtros."}
            {catalog.length > 0 && (
              <button
                type="button"
                onClick={() => { setFilter("todos"); setTone("todas"); setWall(null); }}
                className="ml-2 font-bold text-[#1E1C1A] underline underline-offset-4 hover:text-[#B3141A]"
              >
                Mostrar tudo
              </button>
            )}
          </div>
        )}

        <ul className="mt-6 grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence initial={false}>
            {visible.map((p, i) => (
              <motion.li
                key={p.slug}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}
                className={i === 0 && big ? "sm:col-span-2 lg:row-span-2" : undefined}
              >
                <ProductCard product={p} big={i === 0 && big} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <HowToBuy />
      <WallSimulator catalog={catalog} onFilter={filterByWall} />
    </>
  );
}

/* ---------------------------------------------------------------- vitrine de abertura */

function Hero({ catalog, from }: { catalog: readonly Product[]; from: number | null }) {
  const featured = catalog.slice(0, SPOTLIGHT);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const shop = useShop();
  const current = featured[index % Math.max(featured.length, 1)];

  useEffect(() => {
    if (paused || reduce || featured.length < 2) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % featured.length), SPOTLIGHT_MS);
    return () => clearTimeout(id);
  }, [index, paused, reduce, featured.length]);

  const go = (delta: number) => setIndex((i) => (i + delta + featured.length) % featured.length);

  return (
    <section id="vitrine" className={`${s.grain} relative overflow-hidden text-[#F5F0E6]`} aria-labelledby="hero-titulo">
      <div className={s.glow} aria-hidden="true" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 lg:pt-16 lg:pb-24 grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-14 items-center">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full bg-[#F2B705] text-[#1E1C1A] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider">
            <Truck className="w-3.5 h-3.5" aria-hidden="true" /> Pronta entrega em {STORE.city}
          </p>
          <h1 id="hero-titulo" className={`${s.display} mt-6 text-5xl sm:text-6xl lg:text-[5.4rem] font-extrabold uppercase leading-[0.88]`}>
            Sua cozinha nova<br />
            <span className="text-[#F2B705]">já está na loja.</span>
          </h1>
          <p className="mt-6 text-base sm:text-lg text-[#D9D2C5] max-w-lg leading-relaxed">
            Conjuntos de cozinha, armários e balcões montados no nosso showroom. Veja cada um de perto, escolha a cor e mande o pedido pronto pelo WhatsApp.
          </p>

          <dl className="mt-8 grid grid-cols-3 max-w-md divide-x divide-white/15 rounded-2xl bg-white/5 ring-1 ring-white/10">
            <div className="px-3 sm:px-4 py-3">
              <dt className="text-[11px] uppercase tracking-wider text-[#BDB5A6]">Na vitrine</dt>
              <dd className={`${s.display} text-2xl sm:text-3xl font-extrabold`}>{catalog.length}</dd>
            </div>
            <div className="px-3 sm:px-4 py-3">
              <dt className="text-[11px] uppercase tracking-wider text-[#BDB5A6]">A partir de</dt>
              <dd className={`${s.display} text-2xl sm:text-3xl font-extrabold text-[#F2B705]`}>{from !== null ? money(from) : "—"}</dd>
            </div>
            <div className="px-3 sm:px-4 py-3">
              <dt className="text-[11px] uppercase tracking-wider text-[#BDB5A6]">Pedido</dt>
              <dd className={`${s.display} text-2xl sm:text-3xl font-extrabold`}>WhatsApp</dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#catalogo" className={`${s.btnRed} group`}>
              <span className="px-6 py-4">Ver todos os móveis</span>
              <span className={s.btnArrow}><ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
            </Link>
          </div>
        </div>

        {current && (
          <div
            className="relative min-w-0"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
            role="region"
            aria-roledescription="carrossel"
            aria-label="Destaques da vitrine"
          >
            <div className="relative aspect-square sm:aspect-[5/4.4] overflow-hidden rounded-[28px] bg-[#2A2724] ring-1 ring-white/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)]">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={current.slug}
                  className="absolute inset-0"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }}
                >
                  <ShowcasePhoto src={coverOf(current)} sizes="(min-width: 1024px) 640px, 100vw" priority={index === 0} />
                </motion.div>
              </AnimatePresence>

              {!paused && !reduce && featured.length > 1 && (
                <span key={index} className={s.progress} style={{ animationDuration: `${SPOTLIGHT_MS}ms` }} aria-hidden="true" />
              )}
            </div>

            <div className="relative -mt-8 mx-3 sm:mx-6 rounded-3xl bg-[#F5F0E6] text-[#1E1C1A] p-4 sm:p-5 shadow-2xl">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={current.slug}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#B3141A]">{current.badge ?? CATEGORY_LABELS[current.category]}</p>
                    <Link href={productPath(current.slug)} className={`${s.display} block text-2xl sm:text-3xl font-extrabold uppercase leading-tight hover:text-[#B3141A]`}>
                      {current.name}
                    </Link>
                    <p className="text-sm text-[#5B544B]">{current.tagline}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <p className={`${s.display} text-3xl sm:text-4xl font-extrabold`}>{priceLabel(current.price)}</p>
                    {current.colors.length === 1 ? (
                      <button
                        type="button"
                        onClick={() => shop.add(current, current.colors[0].name)}
                        aria-label={`Pôr ${current.name} no carrinho`}
                        className="grid place-items-center w-12 h-12 rounded-full bg-[#B3141A] text-white hover:bg-[#8C0F14]"
                      >
                        <ShoppingCart className="w-5 h-5" aria-hidden="true" />
                      </button>
                    ) : (
                      <Link href={productPath(current.slug)} aria-label={`Escolher a cor de ${current.name}`} className="grid place-items-center w-12 h-12 rounded-full bg-[#1E1C1A] text-white hover:bg-[#B3141A]">
                        <ArrowRight className="w-5 h-5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {featured.length > 1 && (
              <div className="mt-5 flex items-center gap-3">
                <button type="button" onClick={() => go(-1)} aria-label="Destaque anterior" className={s.roundBtn}>
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <ul className="min-w-0 flex-1 flex gap-2 overflow-x-auto py-1 px-0.5 [scrollbar-width:none]" aria-label="Escolher destaque">
                  {featured.map((p, i) => (
                    <li key={p.slug} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => setIndex(i)}
                        aria-pressed={i === index}
                        aria-label={`Ver ${p.name}`}
                        className="relative block w-14 h-14 sm:w-16 sm:h-16 overflow-hidden rounded-xl ring-2 ring-transparent opacity-60 hover:opacity-100 aria-pressed:opacity-100 aria-pressed:ring-[#F2B705] transition"
                      >
                        <Image src={coverOf(p)} alt="" fill sizes="64px" className="object-cover" />
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => go(1)} aria-label="Próximo destaque" className={s.roundBtn}>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** A arte inteira em primeiro plano, sem cortar o texto da loja, sobre uma cópia desfocada dela mesma. */
function ShowcasePhoto({ src, sizes, priority = false, hoverSrc }: { src: string; sizes: string; priority?: boolean; hoverSrc?: string }) {
  return (
    <>
      <Image src={src} alt="" fill sizes="80px" className="object-cover scale-125 blur-2xl opacity-60" aria-hidden="true" />
      <Image src={src} alt="" fill sizes={sizes} priority={priority} className={`object-contain ${s.zoom} ${hoverSrc ? s.fadeOut : ""}`} />
      {hoverSrc && <Image src={hoverSrc} alt="" fill sizes={sizes} className={`object-contain ${s.zoom} ${s.fadeIn}`} />}
    </>
  );
}

/* ---------------------------------------------------------------- faixa */

function Ribbon() {
  const items = ["Pronta entrega", "Montado no showroom", "Escolha a cor", "Pedido pelo WhatsApp", `Atendemos ${STORE.city} e região`, "Preço na vitrine"];
  const row = (hidden: boolean) => (
    <ul className={s.marqueeRow} aria-hidden={hidden || undefined}>
      {items.map((t) => (
        <li key={t} className="flex items-center gap-6 pr-6">
          <span className={`${s.display} text-xl sm:text-2xl font-extrabold uppercase whitespace-nowrap`}>{t}</span>
          <Sparkles className="w-4 h-4 text-[#B3141A] shrink-0" aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="relative z-10 -mx-4 -mt-5 -rotate-1 overflow-hidden bg-[#F2B705] py-3.5 text-[#1E1C1A] shadow-lg">
      <div className={s.marquee}>
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- card */

function ProductCard({ product, big }: { product: Product; big: boolean }) {
  const shop = useShop();
  const photos = photosFor(product, product.colors[0]?.name);
  const second = photos[1];
  const single = product.colors.length === 1;
  return (
    <article className={`${s.card} group h-full flex flex-col`}>
      <Link
        href={productPath(product.slug)}
        className={`relative block overflow-hidden rounded-[20px] bg-[#EBE3D3] ${big ? "aspect-square lg:aspect-auto lg:flex-1 lg:min-h-[420px]" : "aspect-square"}`}
      >
        <ShowcasePhoto
          src={coverOf(product)}
          hoverSrc={second}
          sizes={big ? "(min-width: 1024px) 800px, 100vw" : "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"}
        />
        {product.badge && (
          <span className="absolute top-3 left-3 rounded-full bg-[#1E1C1A] text-[#F2B705] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider">{product.badge}</span>
        )}
        {second && (
          <span className="absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#1E1C1A]">{photos.length} fotos</span>
        )}
        <span className="sr-only">Ver {product.name}</span>
      </Link>

      <div className={`px-1.5 pt-4 pb-1 flex flex-col ${big ? "" : "flex-1"}`}>
        <div className="flex items-center justify-between gap-3 text-xs font-bold">
          <span className="uppercase tracking-wider text-[#B3141A]">{CATEGORY_LABELS[product.category]}</span>
          {product.width !== null && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EBE3D3] px-2.5 py-1 text-[#1E1C1A]">
              <MoveHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="sr-only">Largura: </span>{meters(product.width)}
            </span>
          )}
        </div>
        <h3 className={`${s.display} mt-2 font-extrabold uppercase leading-[0.95] ${big ? "text-3xl sm:text-4xl" : "text-2xl"}`}>
          <Link href={productPath(product.slug)} className="hover:text-[#B3141A]">{product.name}</Link>
        </h3>
        <p className="mt-1.5 text-sm text-[#5B544B]">{product.tagline}</p>

        <div className="mt-auto pt-5 flex items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5" aria-label={`Cores: ${product.colors.map((c) => c.name).join(", ")}`}>
              {product.colors.map((c) => (
                <span key={c.name} title={c.name} className="w-4 h-4 rounded-full ring-1 ring-[#1E1C1A]/25" style={{ backgroundColor: c.hex }} />
              ))}
              <span className="ml-1 text-xs text-[#5B544B]">{single ? product.colors[0].name : `${product.colors.length} cores`}</span>
            </div>
            <p className={`${s.display} mt-1.5 font-extrabold leading-none ${product.price === null ? "text-xl" : big ? "text-4xl sm:text-5xl" : "text-3xl"}`}>
              {priceLabel(product.price)}
            </p>
          </div>
          {single ? (
            <button
              type="button"
              onClick={() => shop.add(product, product.colors[0].name)}
              aria-label={`Pôr ${product.name} no carrinho`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-3 bg-[#B3141A] hover:bg-[#8C0F14] text-white text-sm font-extrabold transition-colors"
            >
              <ShoppingCart className="w-4 h-4" aria-hidden="true" />
              <span className={big ? "" : "hidden xl:inline"}>Pôr no carrinho</span>
            </button>
          ) : (
            <Link
              href={productPath(product.slug)}
              className="inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-3 bg-[#1E1C1A] hover:bg-[#B3141A] text-white text-sm font-extrabold transition-colors"
            >
              Escolher a cor <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- como comprar */

function HowToBuy() {
  const steps = [
    { icon: Store, title: "Escolha o móvel e a cor", text: "Cada móvel tem página com fotos, medidas e as cores que a loja tem." },
    { icon: ShoppingCart, title: "Ponha no carrinho", text: "Junte a cozinha, o balcão e o armário num pedido só." },
    { icon: MessageCircle, title: "Mande pelo WhatsApp", text: "O pedido chega escrito para a loja, que confirma a disponibilidade, a entrega e o pagamento." },
  ];
  return (
    <section id="como-comprar" aria-labelledby="como-titulo" className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 pt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <h2 id="como-titulo" className={`${s.display} text-4xl sm:text-5xl font-extrabold uppercase leading-none`}>Comprar é simples</h2>
        <p className="text-sm text-[#5B544B]">Atendemos {STORE.area}.</p>
      </div>
      <ol className="mt-8 grid md:grid-cols-3 gap-4">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-[0_1px_0_rgba(30,28,26,0.06),0_20px_40px_-28px_rgba(30,28,26,0.35)]">
            <span className={`${s.display} absolute -right-1 -top-5 text-[7rem] font-extrabold leading-none text-[#F2B705]/30`} aria-hidden="true">{i + 1}</span>
            <span className="relative grid place-items-center w-12 h-12 rounded-2xl bg-[#B3141A] text-white">
              <Icon className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="relative mt-4 text-lg font-bold">{title}</h3>
            <p className="relative mt-1 text-sm text-[#5B544B] leading-relaxed">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------------------------------------------------------------- simulador da parede */

const WALL_MIN = 1.5;
const WALL_MAX = 4;
/** Cena desenhada no simulador, em metros: a parede mais larga cabe com folga dos lados. */
const SCENE_W = 4.3;
const SCENE_H = 2.7;
const FLOOR = 0.3;
const PRESETS = [2, 2.5, 3, 3.5];

/** "Cabe na minha parede?": a pessoa diz quanto mede a parede e vê o móvel desenhado em escala, na cor dele. */
function WallSimulator({ catalog, onFilter }: { catalog: readonly Product[]; onFilter: (wall: number) => void }) {
  const sized = catalog.filter((p) => p.width !== null);
  const [wall, setWall] = useState(3);
  const [slug, setSlug] = useState(sized[0]?.slug ?? "");
  if (!sized.length) return null;

  const picked = sized.find((p) => p.slug === slug) ?? sized[0];
  const width = picked.width ?? 0;
  const fits = width <= wall + 0.0001;
  const diff = Math.abs(wall - width);
  const fitting = sized.filter((p) => (p.width ?? 0) <= wall).length;
  const x = (m: number) => `${(m / SCENE_W) * 100}%`;
  const y = (m: number) => `${(m / SCENE_H) * 100}%`;
  const wallLeft = (SCENE_W - wall) / 2;
  const height = picked.category === "cozinhas" ? 2.05 : 0.88;

  return (
    <section id="medida" aria-labelledby="medida-titulo" className="scroll-mt-24 max-w-7xl mx-auto px-4 sm:px-6 pt-24">
      <div className={`${s.grain} rounded-[32px] text-[#F5F0E6] p-5 sm:p-8 lg:p-10 grid lg:grid-cols-[0.85fr_1.15fr] gap-8 lg:gap-10 items-start`}>
        <div className="min-w-0">
          <p className={`${s.eyebrow} ${s.eyebrowLight}`}>Simulador</p>
          <h2 id="medida-titulo" className={`${s.display} mt-2 text-4xl sm:text-5xl font-extrabold uppercase leading-[0.92]`}>
            Cabe na minha parede?
          </h2>
          <p className="mt-4 text-[#D9D2C5] leading-relaxed">
            Meça a parede de canto a canto, coloque a medida e escolha o móvel. O desenho mostra em escala se ele cabe e quanto sobra.
          </p>

          <div className="mt-6 rounded-3xl bg-white/5 ring-1 ring-white/10 p-5">
            <label htmlFor="parede" className="flex items-baseline justify-between gap-4 font-bold">
              Minha parede tem
              <span className={`${s.display} text-5xl font-extrabold text-[#F2B705] tabular-nums`}>{meters(wall)}</span>
            </label>
            <input
              id="parede"
              type="range"
              min={WALL_MIN}
              max={WALL_MAX}
              step={0.01}
              value={wall}
              onChange={(e) => setWall(Number(e.target.value))}
              aria-valuetext={meters(wall)}
              className={`${s.range} mt-4 w-full`}
            />
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Medidas comuns">
              {PRESETS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setWall(m)}
                  aria-pressed={wall === m}
                  className="rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-white/20 hover:bg-white/10 aria-pressed:bg-[#F2B705] aria-pressed:text-[#1E1C1A] aria-pressed:ring-[#F2B705]"
                >
                  {meters(m)}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-wider text-[#BDB5A6]">Escolha o móvel</p>
          <ul className="mt-2 grid sm:grid-cols-2 gap-2">
            {sized.map((p) => {
              const ok = (p.width ?? 0) <= wall;
              return (
                <li key={p.slug}>
                  <button
                    type="button"
                    onClick={() => setSlug(p.slug)}
                    aria-pressed={p.slug === picked.slug}
                    className="group/opt w-full flex items-center gap-3 rounded-2xl p-2 pr-3 text-left ring-1 ring-white/10 hover:bg-white/5 aria-pressed:bg-[#F5F0E6] aria-pressed:text-[#1E1C1A] transition-colors"
                  >
                    <span className="relative w-11 h-11 shrink-0 overflow-hidden rounded-xl">
                      <Image src={coverOf(p)} alt="" fill sizes="44px" className="object-cover" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold leading-tight truncate">{p.name}</span>
                      <span className={`inline-flex items-center gap-1 text-xs font-extrabold ${ok ? "text-[#4CBF6B] group-aria-pressed/opt:text-[#1E6B34]" : "text-[#F0767A] group-aria-pressed/opt:text-[#B3141A]"}`}>
                        {ok ? <Check className="w-3 h-3" aria-hidden="true" /> : <X className="w-3 h-3" aria-hidden="true" />}
                        {meters(p.width ?? 0)} · {ok ? "cabe" : "não cabe"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="min-w-0 lg:sticky lg:top-28">
          <figure className="rounded-3xl bg-[#F5F0E6] text-[#1E1C1A] p-4 sm:p-6">
            <div className="relative w-full overflow-hidden rounded-2xl bg-[#D8CDB9]" style={{ aspectRatio: `${SCENE_W} / ${SCENE_H}` }}>
              {/* parede da pessoa */}
              <div
                className="absolute top-0 bg-[#F1EADC] transition-[left,width] duration-500 ease-out"
                style={{ left: x(wallLeft), width: x(wall), bottom: y(FLOOR) }}
                aria-hidden="true"
              >
                <span className="absolute inset-y-0 left-0 w-1.5 bg-[#C9BDA8]" />
                <span className="absolute inset-y-0 right-0 w-1.5 bg-[#C9BDA8]" />
              </div>
              {/* piso */}
              <div className={`${s.floor} absolute inset-x-0 bottom-0`} style={{ height: y(FLOOR) }} aria-hidden="true" />

              {/* medida da parede */}
              <div className="absolute top-[5%] flex items-center transition-[left,width] duration-500 ease-out" style={{ left: x(wallLeft), width: x(wall) }} aria-hidden="true">
                <span className="h-3 w-px bg-[#5B544B]" />
                <span className="flex-1 h-px bg-[#5B544B]" />
                <span className="mx-2 rounded-full bg-[#1E1C1A] px-2.5 py-0.5 text-[11px] font-bold text-white whitespace-nowrap">parede {meters(wall)}</span>
                <span className="flex-1 h-px bg-[#5B544B]" />
                <span className="h-3 w-px bg-[#5B544B]" />
              </div>

              {/* o móvel, em escala, encostado no canto esquerdo da parede */}
              <div
                className="absolute transition-[left,width,height] duration-500 ease-out"
                style={{ left: x(wallLeft), width: x(width), height: y(height), bottom: y(FLOOR) }}
                aria-hidden="true"
              >
                <Furniture product={picked} />
                {!fits && (
                  <span
                    className="absolute -inset-y-1 right-0 rounded-sm bg-[repeating-linear-gradient(135deg,rgba(179,20,26,0.6)_0_8px,rgba(179,20,26,0.2)_8px_16px)] ring-2 ring-[#B3141A]"
                    style={{ left: `${(wall / width) * 100}%` }}
                  />
                )}
              </div>
            </div>

            <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold">{picked.name} · {meters(width)}</p>
                <p className={`${s.display} text-3xl font-extrabold uppercase ${fits ? "text-[#1E6B34]" : "text-[#B3141A]"}`} role="status">
                  {fits ? (diff < 0.005 ? "Cabe certinho" : `Cabe · sobram ${meters(diff)}`) : `Não cabe · faltam ${meters(diff)}`}
                </p>
              </div>
              <Link href={productPath(picked.slug)} className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 bg-[#1E1C1A] text-white text-sm font-extrabold hover:bg-[#B3141A]">
                Ver o móvel <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </figcaption>
          </figure>

          <button type="button" onClick={() => onFilter(wall)} className={`${s.btnYellow} group mt-4 w-full`}>
            <span className="flex-1 px-6 py-4 text-left">
              {fitting === sized.length ? "Todos os móveis com medida cabem" : `${fitting} de ${sized.length} móveis cabem`} · ver no catálogo
            </span>
            <span className={s.btnArrow}><ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" /></span>
          </button>
          <p className="mt-3 text-xs text-[#BDB5A6]">
            Desenho ilustrativo. Os móveis sem medida informada continuam no catálogo; pergunte a medida no WhatsApp.
          </p>
        </div>
      </div>
    </section>
  );
}

/** Desenho simples do móvel na cor dele: balcões com tampo, aéreo e torre nas cozinhas; só o balcão nos armários. */
function Furniture({ product }: { product: Product }) {
  const color = product.colors[0]?.hex ?? "#F3F1EC";
  const width = product.width ?? 1;
  const kitchen = product.category === "cozinhas";
  const tower = kitchen ? Math.min(0.79 / width, 0.4) : 0;
  const run = width - (kitchen ? 0.79 : 0);
  const doors = Math.max(2, Math.round(run / 0.4));
  const total = kitchen ? 2.05 : 0.88;
  const h = (m: number) => `${(m / total) * 100}%`;
  const door = (key: number) => (
    <span key={key} className="relative flex-1 border-r border-black/15 last:border-r-0">
      <span className="absolute top-1.5 left-1/2 h-[3px] w-1/3 -translate-x-1/2 rounded bg-black/25" />
    </span>
  );
  return (
    <div className="absolute inset-0">
      {/* balcões */}
      <div className="absolute bottom-0 left-0" style={{ right: `${tower * 100}%`, height: h(0.85) }}>
        <span className="absolute inset-x-0 top-0 h-[7%] bg-[#1E1C1A]" />
        <span className="absolute inset-x-0 top-[7%] bottom-[10%] flex ring-1 ring-black/15" style={{ backgroundColor: color }}>
          {Array.from({ length: doors }, (_, i) => door(i))}
        </span>
        <span className="absolute inset-x-[4%] bottom-0 h-[10%] flex justify-between">
          <span className="w-1.5 bg-[#4A4D52]" />
          <span className="w-1.5 bg-[#4A4D52]" />
          <span className="w-1.5 bg-[#4A4D52]" />
        </span>
      </div>
      {kitchen && (
        <>
          {/* aéreo */}
          <div className="absolute left-[3%] top-0 flex ring-1 ring-black/15" style={{ right: `${tower * 100 + 2}%`, height: h(0.6), backgroundColor: color }}>
            {Array.from({ length: doors }, (_, i) => door(i))}
          </div>
          {/* torre */}
          <div className="absolute right-0 bottom-0 bg-[#F7F5F0] ring-1 ring-black/20" style={{ width: `${tower * 100}%`, height: h(1.98) }}>
            <span className="absolute inset-x-0 top-0 h-[20%] flex" style={{ backgroundColor: color }}>{door(0)}{door(1)}</span>
            <span className="absolute inset-x-[8%] top-[40%] h-px bg-black/15" />
            <span className="absolute inset-x-0 top-[57%] h-[3.5%] bg-[#1E1C1A]" />
            <span className="absolute inset-x-0 bottom-[5%] top-[60.5%] flex" style={{ backgroundColor: color }}>{door(0)}{door(1)}</span>
          </div>
        </>
      )}
    </div>
  );
}
