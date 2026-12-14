"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Link2, ShoppingBag } from "lucide-react";
import { useShop } from "./VortexShell";
import { CATEGORY_LABELS, PRODUCTS, STORE, money, productPath, relatedTo, type SizeType } from "./products";

/** Página de uma peça: fotos, cor, tamanho e o botão que põe na sacola. O link dela pode ir no direct ou no status. */
export function ProductView({ slug }: { slug: string }) {
  const shop = useShop();
  const index = PRODUCTS.findIndex((p) => p.slug === slug);
  const product = PRODUCTS[index];
  const [color, setColor] = useState(product.colors[0].name);
  const [size, setSize] = useState<SizeType | null>(product.sizes ? "M" : null);
  const [side, setSide] = useState<"front" | "back">("front");
  const [copied, setCopied] = useState<"" | "ok" | "erro">("");
  const prev = PRODUCTS[(index - 1 + PRODUCTS.length) % PRODUCTS.length];
  const next = PRODUCTS[(index + 1) % PRODUCTS.length];
  const hasBack = product.backImage !== product.image;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${productPath(product.slug)}`);
      setCopied("ok");
    } catch {
      setCopied("erro");
    }
  }

  return (
    <article className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
      <p className="text-xs font-mono text-zinc-600 mb-6">
        <Link href={`${STORE.path}#vitrine`} className="hover:text-blue-700 underline underline-offset-4">Coleção</Link>
        {" / "}
        {CATEGORY_LABELS[product.category as keyof typeof CATEGORY_LABELS]}
        {" / "}
        <span aria-current="page" className="text-zinc-950 font-bold">{product.name}</span>
      </p>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-14">
        <div>
          <div className="relative aspect-[4/5] rounded-[2rem] overflow-hidden bg-zinc-100 border border-zinc-200">
            <Image
              src={side === "front" ? product.image : product.backImage}
              alt={`${product.name}, ${side === "front" ? "foto principal" : "outro ângulo"}`}
              fill
              priority
              unoptimized
              className="object-cover"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-zinc-950 text-white font-mono text-[10px] font-bold uppercase tracking-wider">
                {product.badge}
              </span>
            )}
          </div>
          {hasBack && (
            <div className="mt-3 flex gap-3" role="group" aria-label="Fotos da peça">
              {(["front", "back"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={side === s}
                  onClick={() => setSide(s)}
                  className="relative w-20 h-24 rounded-xl overflow-hidden border-2 border-transparent aria-pressed:border-blue-600 bg-zinc-100"
                >
                  <Image src={s === "front" ? product.image : product.backImage} alt="" fill unoptimized className="object-cover" />
                  <span className="sr-only">{s === "front" ? "Foto principal" : "Outro ângulo"}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:pt-4">
          <p className="text-[11px] font-mono uppercase tracking-widest text-blue-700 font-bold">
            {product.code} • {product.gsm} • {product.fit}
          </p>
          <h1 className="mt-3 text-4xl sm:text-5xl font-black uppercase tracking-tighter text-zinc-950 leading-[0.95]">{product.name}</h1>
          <p className="mt-4 text-3xl font-black text-zinc-950">{money(product.price)}</p>
          <p className="mt-5 text-sm sm:text-base text-zinc-600 leading-relaxed max-w-lg">{product.description}</p>

          <fieldset className="mt-8">
            <legend className="text-[11px] font-mono uppercase text-zinc-600 mb-2">
              Cor: <strong className="text-zinc-950">{color}</strong>
            </legend>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <label key={c.name} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-zinc-300 bg-white text-xs font-bold text-zinc-700 cursor-pointer has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50 has-[:checked]:text-blue-800 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-600">
                  <input type="radio" name="cor" className="sr-only" checked={color === c.name} onChange={() => setColor(c.name)} />
                  <span className="w-4 h-4 rounded-full border border-zinc-300" style={{ backgroundColor: c.hex }} aria-hidden="true" />
                  {c.name}
                </label>
              ))}
            </div>
          </fieldset>

          {product.sizes ? (
            <fieldset className="mt-6">
              <legend className="text-[11px] font-mono uppercase text-zinc-600 mb-2">
                Tamanho: <strong className="text-zinc-950">{size}</strong>
              </legend>
              <div className="grid grid-cols-5 gap-2 max-w-sm">
                {product.sizes.map((t) => (
                  <label key={t} className="py-2.5 text-center rounded-xl border border-zinc-300 bg-white font-mono text-xs font-bold text-zinc-800 cursor-pointer has-[:checked]:bg-zinc-950 has-[:checked]:border-zinc-950 has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-600">
                    <input type="radio" name="tamanho" className="sr-only" checked={size === t} onChange={() => setSize(t)} />
                    {t}
                  </label>
                ))}
              </div>
              <Link href={`${STORE.path}#fit-finder`} className="inline-block mt-2 text-xs font-semibold text-blue-700 underline underline-offset-4">
                Não sabe o tamanho? Use o guia
              </Link>
            </fieldset>
          ) : (
            <p className="mt-6 text-xs font-mono uppercase text-zinc-600">Tamanho único</p>
          )}

          <div className="mt-8 grid sm:grid-cols-2 gap-3 max-w-lg">
            <button
              type="button"
              onClick={() => shop.add(product, size, color)}
              className="py-4 rounded-full bg-blue-600 hover:bg-zinc-950 text-white font-black uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" /> Pôr na sacola
            </button>
            <button
              type="button"
              onClick={copyLink}
              className="py-4 rounded-full border border-zinc-300 bg-white hover:border-zinc-950 text-zinc-950 font-black uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <Link2 className="w-4 h-4" aria-hidden="true" /> Copiar link da peça
            </button>
          </div>
          <p className="mt-2 min-h-5 text-xs text-zinc-600" role="status">
            {copied === "ok" && "Link copiado. Cole no direct ou no status."}
            {copied === "erro" && "Não deu para copiar aqui. Use o endereço da barra do navegador."}
          </p>

          <dl className="mt-6 border-t border-zinc-200 divide-y divide-zinc-200 max-w-lg">
            {product.details.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3 text-sm">
                <dt className="text-zinc-600">{k}</dt>
                <dd className="font-semibold text-zinc-950 text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <nav aria-label="Outras peças" className="mt-16 grid grid-cols-2 gap-3">
        <Link href={productPath(prev.slug)} className="p-5 rounded-2xl bg-white border border-zinc-200 hover:border-zinc-950">
          <span className="flex items-center gap-1 text-[11px] font-mono uppercase text-zinc-600"><ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" /> Anterior</span>
          <span className="block mt-1 text-sm font-black uppercase text-zinc-950">{prev.name}</span>
        </Link>
        <Link href={productPath(next.slug)} className="p-5 rounded-2xl bg-white border border-zinc-200 hover:border-zinc-950 text-right">
          <span className="flex items-center justify-end gap-1 text-[11px] font-mono uppercase text-zinc-600">Próxima <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" /></span>
          <span className="block mt-1 text-sm font-black uppercase text-zinc-950">{next.name}</span>
        </Link>
      </nav>

      <section className="mt-16" aria-labelledby="combina">
        <h2 id="combina" className="text-3xl font-black uppercase tracking-tighter text-zinc-950">
          Combina <span className="italic font-light text-blue-600">com</span>
        </h2>
        <ul className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-6">
          {relatedTo(product).map((p) => (
            <li key={p.id}>
              <Link href={productPath(p.slug)} className="group block rounded-[1.5rem] bg-white border border-zinc-200 overflow-hidden hover:border-zinc-950">
                <span className="relative block aspect-[4/4.5] bg-zinc-100">
                  <Image src={p.image} alt="" fill unoptimized className="object-cover transition-transform duration-700 group-hover:scale-105" />
                </span>
                <span className="flex items-center justify-between p-4 gap-3">
                  <span className="text-sm font-black uppercase text-zinc-950">{p.name}</span>
                  <span className="text-sm font-black text-zinc-950 shrink-0">{money(p.price)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
