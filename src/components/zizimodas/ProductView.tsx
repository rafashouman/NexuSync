"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, MessageCircle, Ruler, ShoppingBag } from "lucide-react";
import { SITE_URL } from "@/lib/seo";
import {
  CATEGORY_LABELS, ONE_SIZE, categoryPath, isVector, photosFor, priceLabel, productPath, relatedTo, storeWhatsApp, STORE,
  type Product,
} from "./catalog";
import { useCatalog } from "./catalog-context";
import { ProductCard, SizeTable } from "./Storefront";
import { ZiziShell, useShop } from "./ZiziShell";
import s from "./zizi.module.css";

export function ProductView({ product }: { product: Product }) {
  return (
    <ZiziShell>
      <ProductDetail product={product} />
    </ZiziShell>
  );
}

function ProductDetail({ product }: { product: Product }) {
  const shop = useShop();
  const catalog = useCatalog();
  const oneSize = product.sizes.length === 1;
  const [color, setColor] = useState(product.colors[0].name);
  const [size, setSize] = useState(oneSize ? product.sizes[0] : "");
  const [current, setCurrent] = useState(0);
  const [missingSize, setMissingSize] = useState(false);
  const photos = photosFor(product, color);
  const index = Math.min(current, photos.length - 1);
  const src = photos[index];
  const related = relatedTo(product, catalog);

  const go = (step: number) => setCurrent((index + step + photos.length) % photos.length);

  function add() {
    if (!size) {
      setMissingSize(true);
      document.querySelector<HTMLInputElement>('input[name="tamanho"]')?.focus();
      return;
    }
    shop.add(product, color, size);
  }

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-8">
        <nav aria-label="Caminho" className="text-sm text-[#6B5257]">
          <Link href={STORE.path} className="hover:text-[#8C2A3C] hover:underline underline-offset-4">Início</Link>
          <span aria-hidden="true"> / </span>
          <Link href={categoryPath(product.category)} className="hover:text-[#8C2A3C] hover:underline underline-offset-4">{CATEGORY_LABELS[product.category]}</Link>
          <span aria-hidden="true"> / </span>
          <span aria-current="page">{product.name}</span>
        </nav>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 grid gap-10 lg:gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] items-start" aria-labelledby="peca-titulo">
        {/* Galeria */}
        <div className="min-w-0 flex flex-col-reverse sm:flex-row gap-3 lg:sticky lg:top-36">
          {photos.length > 1 && (
            <ul className={`${s.scrollRow} flex sm:flex-col gap-2 overflow-x-auto sm:w-20 shrink-0`} aria-label="Fotos">
              {photos.map((photo, i) => (
                <li key={photo} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setCurrent(i)}
                    aria-label={`Foto ${i + 1} de ${photos.length}`}
                    aria-current={i === index ? "true" : undefined}
                    className={`${s.photoFrame} relative block w-16 sm:w-20 aspect-[4/5] rounded-lg overflow-hidden ring-offset-2 ring-offset-[#FBF1EF] aria-[current=true]:ring-2 aria-[current=true]:ring-[#8C2A3C]`}
                  >
                    <Image src={photo} alt="" fill loading="eager" sizes="80px" unoptimized={isVector(photo)} className="object-cover" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className={`${s.photoFrame} relative flex-1 min-w-0 w-full max-w-[34rem] aspect-[4/5] rounded-t-[999px] rounded-b-2xl overflow-hidden`}>
            <AnimatePresence initial={false} mode="popLayout">
              {src && (
                <motion.div key={src} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-0">
                  <Image
                    src={src}
                    alt={`${product.name}, cor ${color.toLowerCase()}, foto ${index + 1} de ${photos.length}`}
                    fill
                    preload
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    unoptimized={isVector(src)}
                    className="object-cover"
                  />
                </motion.div>
              )}
            </AnimatePresence>
            {photos.length > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label="Foto anterior" className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 grid place-items-center rounded-full bg-white/90 shadow hover:bg-white">
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label="Próxima foto" className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 grid place-items-center rounded-full bg-white/90 shadow hover:bg-white">
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </>
            )}
            {product.badge && <span className={`${s.label} absolute left-1/2 -translate-x-1/2 top-[10%] rounded-full bg-[#8C2A3C] text-white px-3 py-1`}>{product.badge}</span>}
          </div>
        </div>

        {/* Escolhas */}
        <div className="min-w-0 lg:pt-6">
          <p className={`${s.label} text-[#8C2A3C]`}>{CATEGORY_LABELS[product.category]}</p>
          <h1 id="peca-titulo" className={`${s.display} text-4xl sm:text-5xl font-bold mt-2 leading-tight`}>{product.name}</h1>
          <p className={`${s.tag} relative inline-block mt-4 text-xl font-semibold`}>{priceLabel(product.price)}</p>

          <fieldset className="mt-8">
            <legend className="text-sm font-semibold">
              Cor: <span className="font-normal">{color}</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <label key={c.name} className="cursor-pointer rounded-full p-0.5 ring-1 ring-transparent has-[:checked]:ring-[#2A1A1F] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#8C2A3C]">
                  <input type="radio" name="cor" value={c.name} checked={color === c.name} onChange={() => { setColor(c.name); setCurrent(0); }} className="sr-only" />
                  <span className="block w-9 h-9 rounded-full shadow-[inset_0_0_0_1px_rgb(42_26_31/0.2)]" style={{ background: c.hex }} />
                  <span className="sr-only">{c.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6" aria-describedby={missingSize && !size ? "erro-tamanho" : undefined}>
            <div className="flex items-baseline justify-between gap-3">
              <legend className="text-sm font-semibold">
                Tamanho{size && <>: <span className="font-normal">{size === ONE_SIZE ? "único" : size}</span></>}
              </legend>
              {!oneSize && (
                <a href="#tabela-medidas" className="inline-flex items-center gap-1 text-sm underline underline-offset-4 hover:text-[#8C2A3C]">
                  <Ruler className="w-4 h-4" aria-hidden="true" /> Tabela de medidas
                </a>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.sizes.map((value) => (
                <label key={value} className="cursor-pointer">
                  <input type="radio" name="tamanho" value={value} checked={size === value} onChange={() => { setSize(value); setMissingSize(false); }} className="peer sr-only" />
                  <span className="grid place-items-center min-w-12 h-12 px-3 rounded-full border border-[#2A1A1F]/30 bg-white text-sm font-semibold peer-checked:bg-[#2A1A1F] peer-checked:text-white peer-checked:border-[#2A1A1F] peer-focus-visible:ring-2 peer-focus-visible:ring-[#8C2A3C] peer-focus-visible:ring-offset-2 hover:border-[#8C2A3C]">
                    {value === ONE_SIZE ? "Único" : value}
                  </span>
                </label>
              ))}
            </div>
            {missingSize && !size && <p id="erro-tamanho" role="alert" className="mt-2 text-sm font-semibold text-[#8C2A3C]">Escolha o tamanho antes de pôr na sacola.</p>}
          </fieldset>

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button type="button" onClick={add} className="flex-1 inline-flex items-center justify-between rounded-full bg-[#8C2A3C] hover:bg-[#6C1F2E] text-white font-semibold pl-6 pr-1.5 py-1.5">
              Pôr na sacola
              <span className="w-11 h-11 grid place-items-center rounded-full bg-white/15"><ShoppingBag className="w-4 h-4" aria-hidden="true" /></span>
            </button>
            <a
              href={storeWhatsApp(`Olá! Quero saber mais sobre ${product.name} na cor ${color.toLowerCase()}${size ? `, tamanho ${size === ONE_SIZE ? "único" : size}` : ""}: ${SITE_URL}${productPath(product.slug)}`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#2A1A1F]/40 bg-white px-6 py-3.5 font-semibold hover:border-[#8C2A3C] hover:text-[#8C2A3C]"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" /> Tirar dúvida
              <span className="sr-only"> no WhatsApp (abre em nova aba)</span>
            </a>
          </div>

          <div className="mt-10 border-t border-[#2A1A1F]/10 pt-6">
            <h2 className={`${s.display} text-2xl font-bold`}>Sobre a peça</h2>
            <p className="mt-3 leading-relaxed text-[#3F2C31]">{product.description}</p>
            {product.details.length > 0 && (
              <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                {product.details.map(([key, value]) => (
                  <div key={key} className="contents">
                    <dt className="text-[#6B5257]">{key}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {!oneSize && (
            <div id="tabela-medidas" className="mt-8 scroll-mt-32 rounded-2xl bg-white p-5">
              <h2 className={`${s.display} text-2xl font-bold`}>Tabela de medidas</h2>
              <p className="mt-1 text-sm text-[#6B5257]">Medidas do corpo, em centímetros. Entre dois tamanhos, escolha o maior.</p>
              <SizeTable />
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="combina-titulo" className="max-w-7xl mx-auto px-4 sm:px-6 pt-20">
          <p className={`${s.label} text-[#8C2A3C]`}>Monte o look</p>
          <h2 id="combina-titulo" className={`${s.display} text-4xl font-bold mt-2`}>Combina com</h2>
          <ul className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-10">
            {related.map((p) => (
              <li key={p.slug}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
