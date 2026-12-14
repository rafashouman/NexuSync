"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShoppingBag, Plus, Ruler, ArrowDown, Sliders, MessageCircle, Eye } from "lucide-react";
import { ScrollProgress } from "@/components/ui/MotionKit";
import { StickyMobileCta } from "@/components/ui/StickyMobileCta";
import { useShop, VortexShell } from "@/components/streetwear/VortexShell";
import {
  CATEGORY_LABELS, PRODUCTS, SIZES, STORE, money, productPath,
  type CategoryFilter, type ProductItem, type SizeType,
} from "@/components/streetwear/products";

export default function StreetwearPage() {
  return (
    <VortexShell>
      <Storefront />
    </VortexShell>
  );
}

function Storefront() {
  const shop = useShop();
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);

  // Guia de tamanhos
  const [userHeight, setUserHeight] = useState<number>(178);
  const [userWeight, setUserWeight] = useState<number>(76);
  const [fitPreference, setFitPreference] = useState<"regular" | "oversized" | "baggy">("oversized");

  // Combinações
  const [activeHotspot, setActiveHotspot] = useState<number>(0);

  const recommendedSize = useMemo((): SizeType => {
    let baseScore: number;
    if (userHeight > 185 || userWeight > 92) baseScore = 3;
    else if (userHeight > 176 || userWeight > 78) baseScore = 2;
    else if (userHeight > 168 || userWeight > 65) baseScore = 1;
    else baseScore = 0;

    if (fitPreference === "baggy") baseScore = Math.min(4, baseScore + 1);
    if (fitPreference === "regular") baseScore = Math.max(0, baseScore - 1);

    return SIZES[baseScore];
  }, [userHeight, userWeight, fitPreference]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === "all") return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const hero = PRODUCTS[0];

  return (
    <>
      <ScrollProgress />

      {/* ==========================================
          1. HERO
      ========================================== */}
      <section className="relative w-full min-h-screen flex flex-col justify-between p-4 sm:p-6 lg:p-8 pt-24 sm:pt-28">
        <div className="relative flex-1 w-full rounded-[2rem] sm:rounded-[3rem] overflow-hidden shadow-[0_25px_70px_rgba(0,0,0,0.08)] border border-zinc-200/80 flex flex-col justify-between p-6 sm:p-12 lg:p-16 bg-zinc-900">
          <Image
            src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=2000&q=90"
            alt="Arara com roupas da coleção Vortex"
            fill
            priority
            unoptimized
            className="object-cover object-center scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/25 to-zinc-950/30" />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 pt-4">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 backdrop-blur-md text-zinc-950 text-xs font-mono font-bold uppercase tracking-wider shadow-sm">
              <span className="w-2 h-2 rounded-full bg-blue-600" aria-hidden="true" />
              Coleção primavera-verão
            </div>

            <div className="hidden sm:flex items-center gap-6 px-5 py-2 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-white/90 text-xs font-mono">
              <span>MALHA DE ALGODÃO</span>
              <span aria-hidden="true">•</span>
              <span>DO P AO XGG</span>
              <span aria-hidden="true">•</span>
              <span>PEDIDO PELO WHATSAPP</span>
            </div>
          </div>

          <div className="relative z-10 mt-auto grid min-w-0 grid-cols-1 items-end gap-8 pt-16 lg:grid-cols-12">
            <div className="min-w-0 text-white lg:col-span-7">
              <motion.p
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-xs sm:text-sm font-mono uppercase tracking-[0.3em] text-blue-200 mb-3"
              >
                [ Roupas para o seu dia a dia ]
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mb-6 text-4xl font-black uppercase leading-[0.88] tracking-tighter sm:text-7xl xl:text-8xl"
              >
                Seu estilo. <br />
                <span className="italic font-light text-[#FAF9F5]/90">Seu</span> jeito.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-sm sm:text-base text-zinc-200 max-w-lg leading-relaxed mb-8"
              >
                Camisetas, manga longa e acessórios. Escolha a cor e o tamanho, junte as peças na sacola e mande o
                pedido pronto no nosso WhatsApp.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-wrap items-center gap-4"
              >
                <a
                  href="#vitrine"
                  className="flex items-center gap-3 rounded-full bg-white px-5 py-4 text-xs font-black uppercase tracking-wider text-zinc-950 shadow-xl transition-all hover:bg-blue-600 hover:text-white sm:px-8 sm:text-sm"
                >
                  <span>Ver a coleção</span>
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#fit-finder"
                  className="px-6 py-4 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/25 text-white font-bold text-xs sm:text-sm transition-all flex items-center gap-2"
                >
                  <Ruler className="w-4 h-4 text-blue-300" aria-hidden="true" />
                  Descobrir meu tamanho
                </a>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="lg:col-span-5 bg-white/95 backdrop-blur-2xl rounded-3xl p-6 sm:p-7 text-zinc-900 shadow-2xl border border-white"
            >
              <div className="flex items-center justify-between border-b border-zinc-200 pb-4 mb-4 gap-4">
                <Link href={productPath(hero.slug)} className="flex items-center gap-3 group">
                  <span className="relative w-14 h-16 rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200 shrink-0">
                    <Image src={hero.image} alt="" fill unoptimized className="object-cover" />
                  </span>
                  <span>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-blue-700 font-bold block">Destaque da coleção</span>
                    <span className="block text-lg font-black uppercase tracking-tight text-zinc-950 group-hover:text-blue-700">{hero.name}</span>
                    <span className="text-xs text-zinc-600">{hero.subtitle}</span>
                  </span>
                </Link>
                <span className="text-xl font-black text-zinc-950 shrink-0">{money(hero.price)}</span>
              </div>

              <p className="text-[10px] font-mono uppercase text-zinc-600 mb-2">Toque no tamanho para pôr na sacola (cor {hero.colors[0].name.toLowerCase()}):</p>
              <div className="grid grid-cols-5 gap-2">
                {SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    aria-label={`Pôr ${hero.name} tamanho ${sz} na sacola`}
                    onClick={() => shop.add(hero, sz)}
                    className="py-2.5 rounded-xl bg-zinc-100 hover:bg-blue-600 text-zinc-900 hover:text-white font-mono text-xs font-bold border border-zinc-200/80 transition-all"
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ==========================================
          2. VITRINE
      ========================================== */}
      <section id="vitrine" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-blue-700 font-bold mb-2">{"// Camisetas e acessórios"}</p>
            <h2 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter text-zinc-950">
              Peças da <span className="italic font-light text-blue-600">coleção</span>
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoria">
            {([["all", `Todas (${PRODUCTS.length})`], ...Object.entries(CATEGORY_LABELS)] as [CategoryFilter, string][]).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={activeCategory === id}
                onClick={() => setActiveCategory(id)}
                className={`px-4 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                  activeCategory === id ? "bg-zinc-950 text-white shadow-md" : "bg-white text-zinc-600 hover:text-zinc-950 border border-zinc-200"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product) => (
            <motion.li
              layout
              key={product.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              onMouseEnter={() => setHoveredProductId(product.id)}
              onMouseLeave={() => setHoveredProductId(null)}
              className="group rounded-[2rem] bg-white border border-zinc-200/90 hover:border-zinc-400 hover:-translate-y-1 overflow-hidden transition-all flex flex-col justify-between hover:shadow-[0_20px_50px_rgba(0,0,0,0.06)]"
            >
              <ProductCard product={product} hovered={hoveredProductId === product.id} onAdd={(size) => shop.add(product, size)} />
            </motion.li>
          ))}
        </ul>
      </section>

      {/* ==========================================
          3. GUIA DE TAMANHOS
      ========================================== */}
      <section id="fit-finder" className="py-20 bg-[#F2F0E8] border-y border-zinc-200/80 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-[2.5rem] bg-white border border-zinc-200 p-8 sm:p-12 shadow-[0_20px_60px_rgba(0,0,0,0.04)]">
            <div className="grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div>
                  <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-blue-700 font-bold mb-2">
                    <Sliders className="w-3.5 h-3.5" aria-hidden="true" /> Guia de tamanhos
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-black uppercase tracking-tight text-zinc-950">
                    Encontre <span className="italic font-light text-blue-600">seu tamanho</span>
                  </h2>
                  <p className="text-zinc-600 text-sm mt-2">
                    Informe sua altura, seu peso e como prefere vestir a peça. A sugestão é aproximada; se tiver
                    dúvida, pergunte no WhatsApp antes de pedir.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-6 pt-2">
                  <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-zinc-200">
                    <label htmlFor="guia-altura" className="flex justify-between text-xs font-mono mb-2">
                      <span className="text-zinc-600 font-bold">SUA ALTURA</span>
                      <span className="text-blue-700 font-black">{userHeight} cm</span>
                    </label>
                    <input id="guia-altura" type="range" min={155} max={200} value={userHeight} onChange={(e) => setUserHeight(Number(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
                  </div>
                  <div className="p-5 rounded-2xl bg-[#FAF9F5] border border-zinc-200">
                    <label htmlFor="guia-peso" className="flex justify-between text-xs font-mono mb-2">
                      <span className="text-zinc-600 font-bold">SEU PESO</span>
                      <span className="text-blue-700 font-black">{userWeight} kg</span>
                    </label>
                    <input id="guia-peso" type="range" min={50} max={120} value={userWeight} onChange={(e) => setUserWeight(Number(e.target.value))} className="w-full accent-blue-600 cursor-pointer" />
                  </div>
                </div>

                <div>
                  <p className="text-xs font-mono uppercase text-zinc-600 font-bold mb-2.5">Como prefere vestir?</p>
                  <div className="grid grid-cols-3 gap-3">
                    {([
                      { id: "regular", label: "Mais justo", desc: "Próximo ao corpo" },
                      { id: "oversized", label: "Soltinho", desc: "Com folga confortável" },
                      { id: "baggy", label: "Bem largo", desc: "Caimento mais amplo" },
                    ] as const).map((style) => (
                      <button
                        key={style.id}
                        type="button"
                        aria-pressed={fitPreference === style.id}
                        onClick={() => setFitPreference(style.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all ${
                          fitPreference === style.id ? "bg-blue-600 border-blue-600 text-white shadow-md" : "bg-[#FAF9F5] border-zinc-200 text-zinc-700 hover:border-zinc-400"
                        }`}
                      >
                        <span className="text-xs font-bold block">{style.label}</span>
                        <span className={`text-[10px] ${fitPreference === style.id ? "text-blue-100" : "text-zinc-600"}`}>{style.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="p-8 rounded-3xl bg-[#FAF9F5] border border-zinc-200 text-center" aria-live="polite">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-blue-700 font-bold mb-2">Sugestão de tamanho</p>
                  <p className="text-7xl font-black text-zinc-950 my-3">{recommendedSize}</p>
                  <p className="text-xs text-zinc-600 max-w-xs mx-auto mb-6 leading-relaxed">
                    Para <strong>{userHeight} cm</strong> e <strong>{userWeight} kg</strong> com caimento{" "}
                    <strong>{{ regular: "mais justo", oversized: "soltinho", baggy: "bem largo" }[fitPreference]}</strong>, o{" "}
                    <strong className="text-blue-700">{recommendedSize}</strong> é um bom ponto de partida.
                  </p>
                  <a href="#vitrine" className="inline-flex items-center justify-center gap-2 w-full py-4 rounded-full bg-zinc-950 hover:bg-blue-600 text-white font-black uppercase tracking-wider text-xs transition-all">
                    Ver peças no tamanho {recommendedSize}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          4. COMBINAÇÕES
      ========================================== */}
      <section id="lookbook" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-blue-700 font-bold mb-2">{"// Ideias para combinar"}</p>
            <h2 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter text-zinc-950">
              Monte o <span className="italic font-light text-blue-600">look</span>
            </h2>
          </div>
          <p className="text-xs font-mono text-zinc-600 uppercase">[ Toque nos pontos (+) da foto para ver cada peça ]</p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 relative aspect-[16/11] rounded-[2.5rem] overflow-hidden border border-zinc-200 bg-zinc-100 shadow-lg">
            <Image
              src="https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1400&q=85"
              alt="Pessoa vestindo uma combinação de peças da loja"
              fill
              unoptimized
              className="object-cover"
            />
            {[
              { pos: "top-[38%] left-[45%]", n: 0 },
              { pos: "top-[62%] left-[58%]", n: 1 },
            ].map(({ pos, n }) => (
              <button
                key={n}
                type="button"
                onClick={() => setActiveHotspot(n)}
                aria-label={`Ver peça ${n + 1} da combinação`}
                aria-pressed={activeHotspot === n}
                className={`absolute ${pos} w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-lg ${
                  activeHotspot === n ? "bg-blue-600 text-white scale-125 ring-4 ring-white" : "bg-white text-zinc-950 hover:scale-110"
                }`}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            ))}
          </div>

          <div className="lg:col-span-5">
            {(() => {
              const spot = activeHotspot === 0 ? PRODUCTS[1] : PRODUCTS[5];
              return (
                <div className="p-8 rounded-[2.5rem] bg-white border border-zinc-200 shadow-sm space-y-6" aria-live="polite">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase text-blue-700 font-bold">Peça {activeHotspot + 1} do look</span>
                    <span className="text-xs font-mono text-zinc-600">{spot.code}</span>
                  </div>
                  <div className="flex gap-5 items-center">
                    <div className="relative w-24 h-28 rounded-2xl overflow-hidden shrink-0 border border-zinc-200 bg-zinc-100">
                      <Image src={spot.image} alt="" fill unoptimized className="object-cover" />
                    </div>
                    <div>
                      <h3 className="text-xl font-black uppercase text-zinc-950">{spot.name}</h3>
                      <p className="text-xs text-zinc-600 mt-1">{spot.subtitle}</p>
                      <p className="text-2xl font-black text-blue-700 mt-2">{money(spot.price)}</p>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-600 leading-relaxed">{spot.description}</p>
                  <div className="grid sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => shop.add(spot, spot.sizes ? recommendedSize : null)}
                      className="py-4 rounded-full bg-zinc-950 hover:bg-blue-600 text-white font-black uppercase tracking-wider text-xs transition-all flex items-center justify-center gap-2"
                    >
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" /> {spot.sizes ? `Pôr ${recommendedSize} na sacola` : "Pôr na sacola"}
                    </button>
                    <Link href={productPath(spot.slug)} className="py-4 rounded-full border border-zinc-300 hover:border-zinc-950 text-zinc-950 font-black uppercase tracking-wider text-xs text-center">
                      Ver a peça
                    </Link>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </section>

      {/* ==========================================
          5. COMO PEDIR
      ========================================== */}
      <section id="como-pedir" className="py-24 bg-white border-t border-zinc-200 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-mono uppercase tracking-widest text-blue-700 font-bold">{"// Como pedir"}</p>
            <h2 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter text-zinc-950 leading-none">
              Escolha aqui. <br />
              <span className="italic font-light text-blue-600">Combine no WhatsApp.</span>
            </h2>
            <ol className="space-y-5">
              {[
                ["Escolha as peças", "Toque na foto para ver detalhes, cores e tamanhos de cada peça."],
                ["Junte na sacola", "Ponha quantas peças quiser, cada uma com a sua cor e o seu tamanho."],
                ["Mande o pedido", "A mensagem chega escrita no nosso WhatsApp. Frete e pagamento a gente combina por lá."],
              ].map(([title, text], i) => (
                <li key={title} className="flex gap-4">
                  <span className="shrink-0 w-10 h-10 rounded-full bg-zinc-950 text-white font-mono text-xs font-bold flex items-center justify-center" aria-hidden="true">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-black uppercase text-zinc-950">{title}</h3>
                    <p className="text-sm text-zinc-600">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[2.5rem] bg-[#E9F2EC] border border-zinc-200 p-6 sm:p-8 space-y-3" role="img" aria-label="Exemplo de conversa de pedido no WhatsApp da loja">
              <p className="flex items-center gap-2 text-xs font-bold text-zinc-950 pb-3 border-b border-zinc-300/70">
                <MessageCircle className="w-4 h-4 text-blue-700" aria-hidden="true" /> {STORE.name}
              </p>
              <p className="ml-10 rounded-2xl rounded-tr-sm bg-[#D9FDD3] p-3.5 text-sm text-zinc-900 shadow-sm whitespace-pre-line">
                {`Olá, ${STORE.name}! Quero fazer este pedido:\n• 1x Camiseta estonada, tamanho G, cor cinza: ${money(PRODUCTS[1].price)}\n• 1x Kit bolsa de lona e boné: ${money(PRODUCTS[5].price)}`}
              </p>
              <p className="mr-10 rounded-2xl rounded-tl-sm bg-white p-3.5 text-sm text-zinc-900 shadow-sm">
                Oi! Temos as duas, já separei. Te mando o frete para o seu CEP e a chave Pix.
              </p>
            </div>
          </div>
        </div>
      </section>

      <StickyMobileCta label="Ver a coleção" href="#vitrine" hideWhenVisibleId="vitrine" className="bg-zinc-950 text-white" />
    </>
  );
}

function ProductCard({ product, hovered, onAdd }: { product: ProductItem; hovered: boolean; onAdd: (size: SizeType | null) => void }) {
  return (
    <>
      <Link href={productPath(product.slug)} className="block">
        <span className="relative block aspect-[4/4.5] w-full overflow-hidden bg-zinc-100">
          <Image src={hovered ? product.backImage : product.image} alt="" fill unoptimized className="object-cover transition-transform duration-700 group-hover:scale-105" />
          <span className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <span className="px-3 py-1 rounded-full bg-zinc-950 text-white font-mono text-[10px] font-bold uppercase tracking-wider shadow-sm">
              {product.badge ?? product.code}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-zinc-200 font-mono text-[10px] text-blue-700 font-bold">
              {product.fit}
            </span>
          </span>
          <span className="absolute bottom-3 right-3 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-[11px] font-semibold text-zinc-900 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-sm" aria-hidden="true">
            <Eye className="w-3.5 h-3.5 text-blue-600" /> Ver a peça
          </span>
        </span>

        <span className="block p-6">
          <span className="block text-[11px] font-mono text-zinc-600 mb-1.5">{product.subtitle}</span>
          <span className="block text-xl font-black text-zinc-950 uppercase tracking-tight mb-4 group-hover:text-blue-700 transition-colors">{product.name}</span>
          <span className="flex items-center justify-between pt-2">
            <span className="flex items-center gap-1.5">
              {product.colors.map((c) => (
                <span key={c.name} title={c.name} className="w-4 h-4 rounded-full border border-zinc-300 shadow-inner" style={{ backgroundColor: c.hex }} aria-hidden="true" />
              ))}
              <span className="text-[11px] text-zinc-600 font-mono ml-1">
                {product.colors.length} {product.colors.length > 1 ? "cores" : "cor"}
              </span>
            </span>
            <span className="text-xl font-black text-zinc-950">{money(product.price)}</span>
          </span>
        </span>
      </Link>

      <div className="px-6 pb-6 pt-3 border-t border-zinc-100 bg-zinc-50/60">
        {product.sizes ? (
          <>
            <p className="text-[10px] font-mono uppercase text-zinc-600 mb-2">Pôr na sacola, cor {product.colors[0].name.toLowerCase()}:</p>
            <div className="grid grid-cols-5 gap-1.5">
              {product.sizes.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  aria-label={`Pôr ${product.name} tamanho ${sz} na sacola`}
                  onClick={() => onAdd(sz)}
                  className="py-2 rounded-xl bg-white hover:bg-zinc-950 border border-zinc-200 hover:border-zinc-950 text-xs font-mono font-bold text-zinc-800 hover:text-white transition-all"
                >
                  {sz}
                </button>
              ))}
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={() => onAdd(null)}
            className="w-full py-2.5 rounded-xl bg-white hover:bg-zinc-950 border border-zinc-200 hover:border-zinc-950 text-xs font-mono font-bold uppercase text-zinc-800 hover:text-white transition-all"
          >
            Pôr na sacola · tamanho único
          </button>
        )}
      </div>
    </>
  );
}
