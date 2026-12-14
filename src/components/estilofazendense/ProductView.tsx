"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Link2, MessageCircle, MoveHorizontal, ShoppingCart } from "lucide-react";
import { useShop } from "./EstiloShell";
import { CATEGORY_LABELS, STORE, cm, coverOf, meters, photosFor, priceLabel, productPath, relatedTo, storeWhatsApp } from "./catalog";
import { useCatalog } from "./catalog-context";
import { SITE_URL } from "@/lib/seo";
import s from "./estilo.module.css";

/** Página de um móvel: até 5 fotos, cor, medidas, preço e o botão que põe no carrinho. O link pode ir no direct ou no status. */
export function ProductView({ slug }: { slug: string }) {
  const shop = useShop();
  const catalog = useCatalog();
  const index = catalog.findIndex((p) => p.slug === slug);
  const product = catalog[index];
  const [color, setColor] = useState(product.colors[0].name);
  const [current, setCurrent] = useState(0);
  const [copied, setCopied] = useState<"" | "ok" | "erro">("");
  const photos = photosFor(product, color);
  const photo = photos[Math.min(current, photos.length - 1)];
  const prev = catalog[(index - 1 + catalog.length) % catalog.length];
  const next = catalog[(index + 1) % catalog.length];

  function pickColor(name: string) {
    setColor(name);
    setCurrent(0);
  }

  function step(delta: number) {
    setCurrent((i) => (i + delta + photos.length) % photos.length);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${productPath(product.slug)}`);
      setCopied("ok");
    } catch {
      setCopied("erro");
    }
  }

  return (
    <article className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 pb-4">
      <nav aria-label="Você está em" className="text-sm text-[#5B544B] mb-6">
        <Link href={`${STORE.path}#catalogo`} className="underline underline-offset-4 hover:text-[#B3141A]">Catálogo</Link>
        {" / "}
        {CATEGORY_LABELS[product.category]}
        {" / "}
        <span aria-current="page" className="font-bold text-[#1E1C1A]">{product.name}</span>
      </nav>

      <div className="grid lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-12">
        <div>
          <div className={`${s.photoFrame} relative aspect-square border-2 border-[#1E1C1A] overflow-hidden`}>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div key={photo} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <Image
                  src={photo}
                  alt={`${product.name}, cor ${color.toLowerCase()}, foto ${Math.min(current, photos.length - 1) + 1} de ${photos.length}`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 680px, 100vw"
                  className="object-contain"
                />
              </motion.div>
            </AnimatePresence>
            {product.badge && (
              <span className="absolute top-3 left-3 z-10 bg-[#1E1C1A] text-[#F2B705] px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider">{product.badge}</span>
            )}
            {photos.length > 1 && (
              <div className="absolute bottom-3 right-3 z-10 flex">
                <button type="button" onClick={() => step(-1)} aria-label="Foto anterior" className="p-2.5 bg-[#1E1C1A] text-white hover:bg-[#B3141A]">
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <span className="px-3 grid place-items-center bg-white text-sm font-bold border-y-2 border-[#1E1C1A]" aria-hidden="true">
                  {Math.min(current, photos.length - 1) + 1}/{photos.length}
                </span>
                <button type="button" onClick={() => step(1)} aria-label="Próxima foto" className="p-2.5 bg-[#1E1C1A] text-white hover:bg-[#B3141A]">
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {photos.length > 1 && (
            <ul className="mt-3 grid grid-cols-5 gap-2" aria-label="Fotos do móvel">
              {photos.map((src, i) => (
                <li key={src}>
                  <button
                    type="button"
                    onClick={() => setCurrent(i)}
                    aria-pressed={i === Math.min(current, photos.length - 1)}
                    aria-label={`Ver foto ${i + 1}`}
                    className={`${s.photoFrame} relative block w-full aspect-square border-2 border-transparent aria-pressed:border-[#B3141A] hover:border-[#1E1C1A]`}
                  >
                    <Image src={src} alt="" fill sizes="120px" className="object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#B3141A]">{CATEGORY_LABELS[product.category]}</p>
          <h1 className={`${s.display} mt-2 text-4xl sm:text-5xl font-extrabold uppercase leading-[0.95]`}>{product.name}</h1>

          <div className="mt-5 flex flex-wrap items-center gap-4">
            <p className={`${s.tag} ${s.display} relative pr-5 py-2 text-3xl sm:text-4xl font-extrabold`}>{priceLabel(product.price)}</p>
            {product.width !== null && (
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold ring-1 ring-[#1E1C1A]/15">
                <MoveHorizontal className="w-4 h-4 text-[#B3141A]" aria-hidden="true" />
                <span className="sr-only">Largura: </span>{meters(product.width)} de largura
              </p>
            )}
          </div>
          {product.price === null && (
            <p className="mt-2 text-sm text-[#5B544B]">A loja confirma o preço e a disponibilidade da cor no WhatsApp. Você pode pôr no carrinho mesmo assim.</p>
          )}

          <p className="mt-6 text-base leading-relaxed text-[#3A352F]">{product.description}</p>

          <ul className="mt-5 grid sm:grid-cols-2 gap-2">
            {product.highlights.map((h) => (
              <li key={h} className="flex items-center gap-2 text-sm font-bold">
                <Check className="w-4 h-4 text-[#B3141A] shrink-0" aria-hidden="true" /> {h}
              </li>
            ))}
          </ul>

          <fieldset className="mt-8">
            <legend className="text-sm font-bold mb-2">
              Cor: <span className="text-[#B3141A]">{color}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <label
                  key={c.name}
                  className="inline-flex items-center gap-2.5 pl-2 pr-4 py-2 border-2 border-[#1E1C1A]/25 bg-white text-sm font-bold cursor-pointer hover:border-[#1E1C1A] has-[:checked]:border-[#1E1C1A] has-[:checked]:bg-[#F2B705] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#B3141A] has-[:focus-visible]:ring-offset-2"
                >
                  <input type="radio" name="cor" className="sr-only" checked={color === c.name} onChange={() => pickColor(c.name)} />
                  <span className="w-7 h-7 border-2 border-[#1E1C1A]/30" style={{ backgroundColor: c.hex }} aria-hidden="true" />
                  {c.name}
                </label>
              ))}
            </div>
            {product.colors.length > 1 && product.colors.some((c) => !product.photos.some((p) => p.color === c.name)) && (
              <p className="mt-2 text-xs text-[#5B544B]">As fotos mostram uma das cores; a loja manda foto da cor escolhida no WhatsApp.</p>
            )}
          </fieldset>

          <div className="mt-8 grid sm:grid-cols-[1.4fr_1fr] gap-3">
            <button
              type="button"
              onClick={() => shop.add(product, color)}
              className="inline-flex items-stretch justify-between bg-[#B3141A] hover:bg-[#8C0F14] text-white font-extrabold text-base transition-colors"
            >
              <span className="px-5 py-4 inline-flex items-center gap-2"><ShoppingCart className="w-5 h-5" aria-hidden="true" /> Pôr no carrinho</span>
              <span className="px-4 grid place-items-center bg-[#8C0F14]"><ArrowRight className="w-5 h-5" aria-hidden="true" /></span>
            </button>
            <a
              href={storeWhatsApp(`Olá! Quero saber mais sobre ${product.name} na cor ${color.toLowerCase()}: ${SITE_URL}${productPath(product.slug)}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-4 border-2 border-[#1E1C1A] hover:bg-[#1E1C1A] hover:text-white font-extrabold text-sm"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" /> Tirar dúvida<span className="sr-only"> no WhatsApp (abre em nova aba)</span>
            </a>
          </div>
          <button type="button" onClick={copyLink} className="mt-3 inline-flex items-center gap-2 text-sm font-bold underline underline-offset-4 hover:text-[#B3141A]">
            <Link2 className="w-4 h-4" aria-hidden="true" /> Copiar o link deste móvel
          </button>
          <p className="min-h-5 text-xs text-[#5B544B]" role="status">
            {copied === "ok" && "Link copiado. Cole no direct ou no status."}
            {copied === "erro" && "Não deu para copiar aqui. Use o endereço da barra do navegador."}
          </p>

          {product.modules.length > 0 && (
            <section aria-labelledby="medidas" className="mt-6">
              <h2 id="medidas" className={`${s.display} text-2xl font-extrabold uppercase`}>Módulos e medidas</h2>
              <div className="mt-3 overflow-x-auto border-2 border-[#1E1C1A] bg-white">
                <table className="w-full text-sm">
                  <caption className="sr-only">Medidas de cada módulo em centímetros</caption>
                  <thead className="bg-[#1E1C1A] text-white text-left">
                    <tr>
                      <th scope="col" className="px-3 py-2 font-bold">Módulo</th>
                      <th scope="col" className="px-3 py-2 font-bold text-right">Altura</th>
                      <th scope="col" className="px-3 py-2 font-bold text-right">Largura</th>
                      <th scope="col" className="px-3 py-2 font-bold text-right">Prof.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {product.modules.map((m) => (
                      <tr key={m.name} className="border-t border-[#1E1C1A]/15 align-top">
                        <th scope="row" className="px-3 py-2.5 text-left font-bold">
                          {m.name}
                          {m.note && <span className="block text-xs font-normal text-[#5B544B]">{m.note}</span>}
                        </th>
                        {m.size ? (
                          m.size.map((v, i) => <td key={i} className="px-3 py-2.5 text-right tabular-nums">{cm(v)} cm</td>)
                        ) : (
                          <td colSpan={3} className="px-3 py-2.5 text-right text-[#5B544B]">—</td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      </div>

      <nav aria-label="Outros móveis" className="mt-14 grid grid-cols-2 gap-3">
        <Link href={productPath(prev.slug)} className="p-4 sm:p-5 bg-white border-2 border-[#1E1C1A] hover:bg-[#F2B705]">
          <span className="flex items-center gap-1 text-xs font-bold uppercase text-[#5B544B]"><ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Anterior</span>
          <span className={`${s.display} block mt-1 text-lg font-extrabold uppercase leading-tight`}>{prev.name}</span>
        </Link>
        <Link href={productPath(next.slug)} className="p-4 sm:p-5 bg-white border-2 border-[#1E1C1A] hover:bg-[#F2B705] text-right">
          <span className="flex items-center justify-end gap-1 text-xs font-bold uppercase text-[#5B544B]">Próximo <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" /></span>
          <span className={`${s.display} block mt-1 text-lg font-extrabold uppercase leading-tight`}>{next.name}</span>
        </Link>
      </nav>

      <section className="mt-14" aria-labelledby="veja-tambem">
        <h2 id="veja-tambem" className={`${s.display} text-3xl sm:text-4xl font-extrabold uppercase`}>Veja também</h2>
        <ul className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {relatedTo(product, catalog).map((p) => (
            <li key={p.slug}>
              <Link href={productPath(p.slug)} className={`${s.lift} group block bg-white border-2 border-[#1E1C1A]`}>
                <span className={`${s.photoFrame} relative block aspect-square`}>
                  <Image src={coverOf(p)} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-contain" />
                </span>
                <span className="flex items-center justify-between gap-3 p-4 border-t-2 border-[#1E1C1A]">
                  <span className="text-sm font-bold group-hover:text-[#B3141A]">{p.name}</span>
                  <span className={`${s.display} text-xl font-extrabold shrink-0`}>{priceLabel(p.price)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
