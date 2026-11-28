"use client";

import { useEffect, useRef, useState } from "react";
import { useFocusTrap } from "@/components/ui/useFocusTrap";
import { waLink } from "@/lib/site-config";
import { money, orderMessage, parsePrice, priceInput, STORE, type Product, type Swatch } from "./data";
import { ProductArt } from "./ProductArt";
import { editProduct, resetVitrine, useVitrineProducts } from "./store";
import s from "./vitrine.module.css";

/**
 * Vitrine 18 em funcionamento: 18 nichos que acendem um a um, ficha da peça com cor e tamanho
 * e a mensagem que chegaria no WhatsApp da loja. No "modo dona" a visitante troca preço e marca esgotado.
 * `compact` é a versão que roda dentro do celular na página de oferta.
 */
export function VitrineDemo({ compact = false }: { compact?: boolean }) {
  const products = useVitrineProducts();
  const [owner, setOwner] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [lit, setLit] = useState(false);
  const gridRef = useRef<HTMLUListElement>(null);
  const open = products.find((p) => p.id === openId) ?? null;

  // Os nichos acendem quando a vitrine entra na tela.
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setLit(true);
        io.disconnect();
      }
    }, { threshold: 0.15 });
    io.observe(grid);
    return () => io.disconnect();
  }, []);

  const soldCount = products.filter((p) => p.soldOut).length;

  return (
    <div className={`${s.vitrine} ${compact ? s.compact : ""}`} data-owner={owner ? "true" : "false"}>
      <header className={s.head}>
        <div>
          <p className={s.city}>{STORE.city} · demonstração</p>
          {compact ? <p className={s.brand}>{STORE.name}</p> : <h1 className={s.brand}>{STORE.name}</h1>}
          {!compact && <p className={s.tagline}>{STORE.tagline}</p>}
        </div>
        <button type="button" className={s.ownerBtn} aria-pressed={owner} onClick={() => setOwner((v) => !v)}>
          {owner ? "Sair do modo dona" : "Entrar como dona"}
        </button>
      </header>

      {owner && (
        <div className={s.ownerBar} role="status">
          <p>
            <b>Modo dona.</b> Troque um preço ou marque uma peça como esgotada. Fica salvo só neste navegador.
          </p>
          <button type="button" onClick={resetVitrine}>Desfazer mudanças</button>
        </div>
      )}

      <ul ref={gridRef} className={`${s.grid} ${lit ? s.lit : ""}`} aria-label={`${products.length} peças da vitrine${soldCount ? `, ${soldCount} esgotada${soldCount > 1 ? "s" : ""}` : ""}`}>
        {products.map((p, i) => (
          <li key={p.id} className={s.niche} data-sold={p.soldOut ? "true" : "false"} style={{ "--i": i } as React.CSSProperties}>
            {owner ? <OwnerCard key={p.price} product={p} /> : <ShopCard product={p} onOpen={() => setOpenId(p.id)} />}
          </li>
        ))}
      </ul>

      {open && <ProductSheet key={open.id} product={open} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function ShopCard({ product, onOpen }: { product: Product; onOpen: () => void }) {
  return (
    <button type="button" className={s.card} onClick={onOpen} disabled={product.soldOut} aria-label={`${product.name}, ${money(product.price)}${product.soldOut ? ", esgotada" : ""}`}>
      <span className={s.light} aria-hidden="true" />
      <ProductArt kind={product.kind} color={product.colors[0].hex} className={s.art} />
      <span className={s.name}>{product.name}</span>
      <span className={s.tag}>{product.soldOut ? "Esgotado" : money(product.price)}</span>
    </button>
  );
}

function OwnerCard({ product }: { product: Product }) {
  const [text, setText] = useState(priceInput(product.price));
  const [error, setError] = useState(false);
  const inputId = `preco-${product.id}`;

  function commit() {
    const value = parsePrice(text);
    if (value === null) {
      setError(true);
      return;
    }
    setError(false);
    setText(priceInput(value));
    if (value !== product.price) editProduct(product.id, { price: value });
  }

  return (
    <div className={s.card}>
      <span className={s.light} aria-hidden="true" />
      <ProductArt kind={product.kind} color={product.colors[0].hex} className={s.art} />
      <span className={s.name}>{product.name}</span>
      <label className={s.priceField} htmlFor={inputId}>
        <span>R$</span>
        <input
          id={inputId}
          inputMode="decimal"
          value={text}
          aria-label={`Preço de ${product.name}`}
          aria-invalid={error}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
        />
      </label>
      <label className={s.switch}>
        <input type="checkbox" checked={Boolean(product.soldOut)} onChange={(e) => editProduct(product.id, { soldOut: e.target.checked })} />
        <span>Esgotado</span>
      </label>
    </div>
  );
}

function ProductSheet({ product, onClose }: { product: Product; onClose: () => void }) {
  const [color, setColor] = useState<Swatch>(product.colors[0]);
  const [size, setSize] = useState<string | undefined>(product.sizes?.[0]);
  const [preview, setPreview] = useState(false);
  const ref = useFocusTrap<HTMLDivElement>(true, onClose);
  const message = orderMessage(product, color, size);
  const titleId = `ficha-${product.id}`;

  return (
    <div className={s.backdrop} onClick={onClose}>
      <div ref={ref} className={s.sheet} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <button type="button" className={s.close} onClick={onClose} aria-label="Fechar">×</button>
        {!preview ? (
          <>
            <div className={s.sheetArt}>
              <ProductArt kind={product.kind} color={color.hex} className={s.artBig} />
            </div>
            <h2 id={titleId} className={s.sheetTitle}>{product.name}</h2>
            <p className={s.sheetPrice}>{money(product.price)}</p>
            <p className={s.sheetText}>{product.description}</p>

            <fieldset className={s.options}>
              <legend>Cor: {color.name}</legend>
              <div>
                {product.colors.map((c) => (
                  <label key={c.name} className={s.swatch} style={{ "--sw": c.hex } as React.CSSProperties}>
                    <input type="radio" name={`cor-${product.id}`} checked={c.name === color.name} onChange={() => setColor(c)} />
                    <span>{c.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {product.sizes && (
              <fieldset className={s.options}>
                <legend>Tamanho</legend>
                <div>
                  {product.sizes.map((t) => (
                    <label key={t} className={s.size}>
                      <input type="radio" name={`tam-${product.id}`} checked={t === size} onChange={() => setSize(t)} />
                      <span>{t}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <button type="button" className={s.order} onClick={() => setPreview(true)}>Pedir no WhatsApp</button>
          </>
        ) : (
          <>
            <h2 id={titleId} className={s.sheetTitle}>A mensagem que chega no WhatsApp da loja</h2>
            <div className={s.chat}>
              <p className={s.chatHead}>{STORE.name}</p>
              <p className={s.bubble}>{message}</p>
            </div>
            <p className={s.sheetText}>Numa loja de verdade, este botão abre a conversa com a mensagem pronta. Aqui é uma demonstração, então o teste vai para a NexuSync.</p>
            <a
              className={s.order}
              href={waLink(`Testei a demonstração da Vitrine 18. A mensagem do pedido seria: "${message}"`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Enviar este teste para a NexuSync
            </a>
            <button type="button" className={s.back} onClick={() => setPreview(false)}>Voltar para a peça</button>
          </>
        )}
      </div>
    </div>
  );
}
