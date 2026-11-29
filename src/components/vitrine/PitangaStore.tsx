"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { waLink } from "@/lib/site-config";
import {
  money, orderMessage, parsePrice, priceInput, productPath, relatedTo, SCENES, STORE,
  type PhotoId, type Product, type Swatch,
} from "./data";
import { Photo } from "./Photo";
import { editProduct, resetVitrine, useVitrineProducts } from "./store";
import s from "./pitanga.module.css";

type Props = {
  /** Página de uma peça (rota /templates/vitrine-pitanga/[peca]). Sem id, mostra a vitrine. */
  productId?: string;
  /** Versão que roda dentro do celular da página de oferta: troca de "página" sem sair dela. */
  compact?: boolean;
};

/**
 * Ateliê Pitanga, a loja de demonstração da Vitrine 18.
 * A vitrine acende peça por peça quando entra na tela; cada peça tem página própria com cor, tamanho,
 * detalhes e a mensagem que chegaria no WhatsApp. No modo dona, quem testa troca preço e marca esgotado.
 * O layout responde à largura do próprio bloco (container query), então o mesmo código roda na página e no celular.
 */
export function PitangaStore({ productId, compact = false }: Props) {
  const products = useVitrineProducts();
  const [owner, setOwner] = useState(false);
  const [view, setView] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const currentId = compact ? view : productId ?? null;
  const product = currentId ? products.find((p) => p.id === currentId) ?? null : null;

  /** No celular, abrir uma peça é trocar a tela e voltar ao topo dela. */
  function openInPhone(id: string | null, section?: string) {
    setView(id);
    requestAnimationFrame(() => {
      const root = rootRef.current;
      const scroller = root?.parentElement;
      if (!root || !scroller) return;
      const target = section ? root.querySelector<HTMLElement>(`[data-section="${section}"]`) : null;
      scroller.scrollTo({ top: target ? target.offsetTop - 56 : 0, behavior: "auto" });
      root.querySelector<HTMLElement>("[data-focus-start]")?.focus({ preventScroll: true });
    });
  }

  const nav = { compact, open: openInPhone };

  return (
    <div ref={rootRef} className={`${s.store} ${compact ? s.compact : ""}`} data-owner={owner ? "true" : "false"}>
      <TopBar owner={owner} onOwner={() => setOwner((v) => !v)} nav={nav} onProduct={Boolean(product)} />

      {owner && (
        <div className={s.ownerBar} role="status">
          <p><b>Modo dona.</b> Troque um preço ou marque uma peça como esgotada. Fica salvo só neste navegador.</p>
          <button type="button" onClick={resetVitrine}>Desfazer mudanças</button>
          <Link href={`${STORE.path}/painel`}>Estoque e resultados</Link>
        </div>
      )}

      {product ? (
        <ProductView key={product.id} product={product} products={products} owner={owner} nav={nav} />
      ) : (
        <Home products={products} owner={owner} nav={nav} />
      )}

      <Footer compact={compact} />
    </div>
  );
}

type Nav = { compact: boolean; open: (id: string | null, section?: string) => void };

/* ---------------------------------------------------------------- topo */

function TopBar({ owner, onOwner, nav, onProduct }: { owner: boolean; onOwner: () => void; nav: Nav; onProduct: boolean }) {
  const links = [
    ["pecas", "Peças"],
    ["atelie", "Ateliê"],
    ["como-pedir", "Como pedir"],
  ] as const;
  return (
    <header className={s.top}>
      <SectionLink nav={nav} section={null} className={s.wordmark}>
        <span className={s.seed} aria-hidden="true" />
        {STORE.name}
      </SectionLink>
      <nav className={s.topNav} aria-label="Seções da loja">
        {links.map(([id, label]) => (
          <SectionLink key={id} nav={nav} section={id} forceHome={onProduct}>{label}</SectionLink>
        ))}
      </nav>
      <button type="button" className={s.ownerBtn} aria-pressed={owner} onClick={onOwner}>
        <span className={s.ownerDot} aria-hidden="true" />
        Modo dona
      </button>
    </header>
  );
}

/** Link para uma seção da vitrine: âncora na página, troca de tela no celular. */
function SectionLink({ nav, section, className, children, forceHome }: { nav: Nav; section: string | null; className?: string; children: React.ReactNode; forceHome?: boolean }) {
  if (nav.compact) {
    return (
      <button type="button" className={`${s.linkBtn} ${className ?? ""}`} onClick={() => nav.open(null, section ?? undefined)}>
        {children}
      </button>
    );
  }
  const href = section ? `${forceHome ? STORE.path : ""}#${section}` : STORE.path;
  return <Link className={className} href={href}>{children}</Link>;
}

/** Leva a uma peça: link de verdade na página, troca de tela no celular. */
function ProductLink({ nav, product, className, children, label }: { nav: Nav; product: Product; className?: string; children: React.ReactNode; label?: string }) {
  if (nav.compact) {
    return (
      <button type="button" className={className} onClick={() => nav.open(product.id)} aria-label={label}>
        {children}
      </button>
    );
  }
  return <Link className={className} href={productPath(product.id)} aria-label={label}>{children}</Link>;
}

function Arrow() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 12 12 4M5.5 4H12v6.5" />
    </svg>
  );
}

/* ---------------------------------------------------------------- vitrine (home) */

function Home({ products, owner, nav }: { products: Product[]; owner: boolean; nav: Nav }) {
  const H1 = nav.compact ? "h3" : "h1";
  const available = products.filter((p) => !p.soldOut).length;
  const heroProduct = products.find((p) => p.id === "saco-duna") ?? products[0];

  return (
    <>
      <section className={s.hero}>
        <div className={s.heroText}>
          <p className={s.eyebrow}>{STORE.city} · feito à mão</p>
          <H1 className={s.heroTitle}>
            Bolsas que saem da bancada <em>direto para o seu ombro.</em>
          </H1>
          <p className={s.lead}>{STORE.tagline}</p>
          <div className={s.ctas}>
            <SectionLink nav={nav} section="pecas" className={`${s.btn} ${s.btnPit}`}>
              <span>Ver as {products.length} peças</span>
              <em aria-hidden="true"><Arrow /></em>
            </SectionLink>
            <SectionLink nav={nav} section="como-pedir" className={`${s.btn} ${s.btnLine}`}>
              <span>Como pedir</span>
              <em aria-hidden="true"><Arrow /></em>
            </SectionLink>
          </div>
        </div>

        <Spotlight className={s.heroShot}>
          <Photo id={SCENES.hero} alt="Cliente segurando uma bolsa de couro caramelo do ateliê" sizes="(max-width: 760px) 100vw, 46vw" className={s.cover} priority={!nav.compact} />
          <ProductLink nav={nav} product={heroProduct} className={s.hangTag} label={`${heroProduct.name}, ${money(heroProduct.price)}. Ver a peça`}>
            <small>Na foto</small>
            <b>{heroProduct.name}</b>
            <span>{heroProduct.soldOut ? "Esgotada" : money(heroProduct.price)}</span>
          </ProductLink>
          <p className={s.liveCount}>
            <span aria-hidden="true" />
            {available} de {products.length} peças disponíveis
          </p>
        </Spotlight>
      </section>

      <Ticker />

      <Showcase products={products} owner={owner} nav={nav} />
      <Looks products={products} nav={nav} />
      <HowToOrder nav={nav} />
      <Workshop nav={nav} />
    </>
  );
}

/** Foto com foco de luz que segue o ponteiro, como o spot de uma vitrine à noite. */
function Spotlight({ className, children }: { className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover)").matches) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      el.style.setProperty("--mx", `${x}%`);
      el.style.setProperty("--my", `${y}%`);
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      x = ((e.clientX - r.left) / r.width) * 100;
      y = ((e.clientY - r.top) / r.height) * 100;
      el.dataset.follow = "true";
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const leave = () => {
      delete el.dataset.follow;
      el.style.removeProperty("--mx");
      el.style.removeProperty("--my");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}

function Ticker() {
  const items = ["Feito à mão em Porto Alegre", "18 peças na vitrine", "Pedido pronto no WhatsApp", "Retirada no ateliê ou entrega combinada", "Lotes pequenos"];
  return (
    <div className={s.ticker} aria-label={items.join(". ")} role="note">
      <div className={s.tickerTrack} aria-hidden="true">
        {[0, 1].map((copy) => (
          <span key={copy}>
            {items.map((item) => <span key={item}>{item}<i>✳</i></span>)}
          </span>
        ))}
      </div>
    </div>
  );
}

function Showcase({ products, owner, nav }: { products: Product[]; owner: boolean; nav: Nav }) {
  const H2 = nav.compact ? "h4" : "h2";
  const soldCount = products.filter((p) => p.soldOut).length;

  return (
    <section className={s.section} id={nav.compact ? undefined : "pecas"} data-section="pecas">
      <div className={s.sectionHead}>
        <div>
          <p className={s.eyebrow}>A vitrine · {products.length} peças{soldCount ? ` · ${soldCount} esgotada${soldCount > 1 ? "s" : ""}` : ""}</p>
          <H2 className={s.title}>Escolha a peça. <em>A gente separa.</em></H2>
        </div>
      </div>

      <LitGrid label={`${products.length} peças`}>
        {products.map((p, i) => (
          <li key={p.id} className={s.cell} data-sold={p.soldOut ? "true" : "false"} style={{ "--i": i % 4 } as React.CSSProperties}>
            {owner ? <OwnerCard key={p.price} product={p} /> : <ShopCard product={p} nav={nav} n={i + 1} />}
          </li>
        ))}
      </LitGrid>
    </section>
  );
}

/** Lista cujas células acendem quando entram na tela. */
function LitGrid({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.lit = "true";
        io.unobserve(entry.target);
      }
    }, { threshold: 0.2 });
    list.querySelectorAll(":scope > li").forEach((li) => io.observe(li));
    return () => io.disconnect();
  }, []);
  return <ul ref={ref} className={`${s.grid} ${className ?? ""}`} aria-label={label}>{children}</ul>;
}

function ShopCard({ product, nav, n }: { product: Product; nav: Nav; n: number }) {
  return (
    <ProductLink nav={nav} product={product} className={s.card} label={`${product.name}, ${product.soldOut ? "esgotada" : money(product.price)}. Ver a peça`}>
      <span className={s.cardPhoto}>
        <Photo id={product.photo} alt="" sizes="(max-width: 560px) 50vw, (max-width: 1100px) 33vw, 290px" ratio="4:5" className={s.cover} />
        <span className={s.spot} aria-hidden="true" />
        <span className={s.cardN} aria-hidden="true">{String(n).padStart(2, "0")}</span>
        {product.soldOut && <span className={s.stamp} aria-hidden="true">Esgotado</span>}
        <span className={s.dots} aria-hidden="true">
          {product.colors.map((c) => <i key={c.name} style={{ background: c.hex }} />)}
        </span>
        <span className={s.cardGo} aria-hidden="true">Ver peça <Arrow /></span>
      </span>
      <span className={s.cardInfo} aria-hidden="true">
        <b>{product.name}</b>
        <span>{product.soldOut ? <s>{money(product.price)}</s> : money(product.price)}</span>
      </span>
    </ProductLink>
  );
}

function OwnerCard({ product }: { product: Product }) {
  return (
    <div className={`${s.card} ${s.ownerCard}`}>
      <span className={s.cardPhoto}>
        <Photo id={product.photo} alt="" sizes="(max-width: 560px) 50vw, 290px" ratio="4:5" className={s.cover} />
        {product.soldOut && <span className={s.stamp} aria-hidden="true">Esgotado</span>}
      </span>
      <span className={s.cardInfo}><b>{product.name}</b></span>
      <OwnerFields product={product} />
    </div>
  );
}

function OwnerFields({ product }: { product: Product }) {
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
    <div className={s.ownerFields}>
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

function Looks({ products, nav }: { products: Product[]; nav: Nav }) {
  const H2 = nav.compact ? "h4" : "h2";
  const looks = products.filter((p) => p.look);
  const rail = useRef<HTMLUListElement>(null);
  const step = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <section className={s.section}>
      <div className={s.sectionHead}>
        <div>
          <p className={s.eyebrow}>No dia a dia</p>
          <H2 className={s.title}>Como as peças <em>saem na rua.</em></H2>
        </div>
        <div className={s.railBtns}>
          <button type="button" onClick={() => step(-1)} aria-label="Fotos anteriores"><Arrow /></button>
          <button type="button" onClick={() => step(1)} aria-label="Próximas fotos"><Arrow /></button>
        </div>
      </div>
      <ul ref={rail} className={s.rail} aria-label="Peças em uso">
        {looks.map((p) => (
          <li key={p.id}>
            <ProductLink nav={nav} product={p} className={s.look} label={`${p.name} na cor ${p.look!.color.toLowerCase()}. Ver a peça`}>
              <Photo id={p.look!.photo} alt="" sizes="(max-width: 560px) 78vw, 320px" ratio="3:4" className={s.cover} />
              <span className={s.pulse} aria-hidden="true" />
              <span className={s.lookTag} aria-hidden="true">
                <b>{p.name}</b>
                <small>cor {p.look!.color} · {p.soldOut ? "esgotada" : money(p.price)}</small>
              </span>
            </ProductLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

function HowToOrder({ nav }: { nav: Nav }) {
  const H2 = nav.compact ? "h4" : "h2";
  const H3 = nav.compact ? "h5" : "h3";
  const steps = [
    ["Escolha a peça", "Toque na foto para ver detalhes, medidas e as cores que temos."],
    ["Marque cor e tamanho", "As opções ficam na página da peça, sem precisar perguntar."],
    ["Peça no WhatsApp", "A mensagem chega pronta para a gente. Pagamento e entrega combinamos por lá."],
  ] as const;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.play = "true";
      io.disconnect();
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className={`${s.section} ${s.band}`} id={nav.compact ? undefined : "como-pedir"} data-section="como-pedir">
      <div className={s.how}>
        <div>
          <p className={s.eyebrow}>Como pedir</p>
          <H2 className={s.title}>Três toques e o pedido <em>chega escrito.</em></H2>
          <ol className={s.steps}>
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span className={s.stepN}>0{i + 1}</span>
                <div>
                  <H3>{title}</H3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div ref={ref} className={s.chatDemo} aria-label="Exemplo de conversa no WhatsApp da loja" role="img">
          <p className={s.chatHead}><span aria-hidden="true" />{STORE.name} <small>online</small></p>
          <p className={`${s.bubble} ${s.bubbleOut}`}>Oi, quero a peça Bolsa Pitanga, cor caramelo. Vi na vitrine da {STORE.name}.</p>
          <p className={`${s.bubble} ${s.bubbleIn}`}>Oi! Tem sim, separei a sua. Prefere retirar no ateliê ou combinar a entrega?</p>
          <p className={`${s.bubble} ${s.bubbleOut}`}>Retiro amanhã 🙂</p>
        </div>
      </div>
    </section>
  );
}

function Workshop({ nav }: { nav: Nav }) {
  const H2 = nav.compact ? "h4" : "h2";
  return (
    <section className={s.section} id={nav.compact ? undefined : "atelie"} data-section="atelie">
      <div className={s.workshop}>
        <div className={s.mosaic}>
          {SCENES.workshop.map((w, i) => (
            <figure key={w.photo} className={s.tile} style={{ "--i": i } as React.CSSProperties}>
              <Photo id={w.photo} alt={w.alt} sizes="(max-width: 760px) 50vw, 25vw" className={s.cover} />
            </figure>
          ))}
        </div>
        <div>
          <p className={s.eyebrow}>O ateliê</p>
          <H2 className={s.title}>Do couro inteiro <em>à peça pronta.</em></H2>
          <p className={s.lead}>
            Cortamos, costuramos e finalizamos cada peça na nossa bancada em {STORE.city}. As cores saem em lotes pequenos, então uma peça pode esgotar de um dia para o outro. Quando esgota, ela apaga na vitrine na hora, e ninguém pede o que não tem.
          </p>
          <ul className={s.facts}>
            <li><b>Lotes pequenos</b> cada cor sai em poucas unidades</li>
            <li><b>Costura à mão</b> nas alças e acabamentos</li>
            <li><b>Retirada</b> no ateliê ou entrega combinada no WhatsApp</li>
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- página da peça */

function ProductView({ product, products, owner, nav }: { product: Product; products: Product[]; owner: boolean; nav: Nav }) {
  const H1 = nav.compact ? "h3" : "h1";
  const H2 = nav.compact ? "h4" : "h2";
  const [color, setColor] = useState<Swatch>(product.colors[0]);
  const [size, setSize] = useState<string | undefined>(product.sizes?.[0]);
  const [shot, setShot] = useState<"vista" | "detalhe" | "uso">("vista");
  const [preview, setPreview] = useState(false);
  const [copied, setCopied] = useState<"" | "ok" | "erro">("");
  const message = orderMessage(product, color, size);
  const index = products.findIndex((p) => p.id === product.id);
  const prev = products[(index - 1 + products.length) % products.length];
  const next = products[(index + 1) % products.length];
  const related = relatedTo(product, products);

  const shots: { id: typeof shot; label: string; photo: PhotoId; zoom?: number; note: string }[] = [
    { id: "vista", label: "Vista", photo: product.photo, note: `cor ${product.colors[0].name.toLowerCase()}` },
    { id: "detalhe", label: "Detalhe", photo: product.photo, zoom: 2.2, note: `cor ${product.colors[0].name.toLowerCase()}` },
    ...(product.look ? [{ id: "uso" as const, label: "No uso", photo: product.look.photo, note: `cor ${product.look.color.toLowerCase()}` }] : []),
  ];
  const current = shots.find((x) => x.id === shot) ?? shots[0];
  const photoColor = shot === "uso" && product.look ? product.look.color : product.colors[0].name;

  function pickColor(c: Swatch) {
    setColor(c);
    setPreview(false);
    if (product.look && c.name === product.look.color) setShot("uso");
    else if (shot === "uso") setShot("vista");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${productPath(product.id)}`);
      setCopied("ok");
    } catch {
      setCopied("erro");
    }
  }

  return (
    <article className={s.product}>
      <p className={s.crumbs}>
        {nav.compact ? (
          <button type="button" className={s.linkBtn} onClick={() => nav.open(null, "pecas")}>← Voltar à vitrine</button>
        ) : (
          <>
            <Link href={`${STORE.path}#pecas`}>Vitrine</Link> / <span aria-current="page">{product.name}</span>
          </>
        )}
      </p>

      <div className={s.productGrid}>
        <div className={s.gallery}>
          <ZoomFrame key={current.id} soldOut={Boolean(product.soldOut)}>
            <Photo id={current.photo} zoom={current.zoom} ratio="4:5" alt={`${product.name}, ${current.label.toLowerCase()}, ${current.note}`} sizes="(max-width: 760px) 100vw, 50vw" className={s.cover} priority={!nav.compact} />
          </ZoomFrame>
          <div className={s.thumbs} role="group" aria-label="Fotos da peça">
            {shots.map((x) => (
              <button key={x.id} type="button" aria-pressed={x.id === shot} onClick={() => setShot(x.id)}>
                <span className={s.thumbImg}>
                  <Photo id={x.photo} zoom={x.zoom} ratio="1:1" alt="" sizes="96px" className={s.cover} />
                </span>
                <span>{x.label}</span>
              </button>
            ))}
          </div>
          {color.name !== photoColor && (
            <p className={s.colorNote}>Foto na cor {photoColor.toLowerCase()}. Você escolheu {color.name.toLowerCase()}: o modelo é o mesmo.</p>
          )}
        </div>

        <div className={s.info}>
          <p className={s.eyebrow}>Peça {String(index + 1).padStart(2, "0")} de {products.length}</p>
          <H1 className={s.productName} tabIndex={-1} data-focus-start="">{product.name}</H1>
          <p className={s.productPrice}>
            {product.soldOut ? <><s>{money(product.price)}</s> <span className={s.soldBadge}>Esgotada</span></> : money(product.price)}
          </p>
          <p className={s.productText}>{product.description}</p>

          {owner && (
            <div className={s.ownerPanel}>
              <p><b>Modo dona:</b> mude aqui e a vitrine inteira atualiza.</p>
              <OwnerFields key={product.price} product={product} />
            </div>
          )}

          <fieldset className={s.options}>
            <legend>Cor: <b>{color.name}</b></legend>
            <div>
              {product.colors.map((c) => (
                <label key={c.name} className={s.swatch} style={{ "--sw": c.hex } as React.CSSProperties}>
                  <input type="radio" name={`cor-${product.id}`} checked={c.name === color.name} onChange={() => pickColor(c)} />
                  <span>{c.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {product.sizes && (
            <fieldset className={s.options}>
              <legend>Tamanho: <b>{size}</b></legend>
              <div>
                {product.sizes.map((t) => (
                  <label key={t} className={s.size}>
                    <input type="radio" name={`tam-${product.id}`} checked={t === size} onChange={() => { setSize(t); setPreview(false); }} />
                    <span>{t}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {!preview ? (
            <div className={s.buy}>
              <button type="button" className={`${s.btn} ${s.btnPit} ${s.btnWide}`} disabled={product.soldOut} onClick={() => setPreview(true)}>
                <span>{product.soldOut ? "Esgotada no momento" : "Pedir no WhatsApp"}</span>
                <em aria-hidden="true"><Arrow /></em>
              </button>
              <button type="button" className={`${s.btn} ${s.btnLine} ${s.btnWide}`} onClick={copyLink}>
                <span>Copiar link desta peça</span>
                <em aria-hidden="true"><Arrow /></em>
              </button>
              <p className={s.copyStatus} role="status">
                {copied === "ok" && "Link copiado. Cole no direct ou no status."}
                {copied === "erro" && "Não deu para copiar aqui. Use o endereço da barra do navegador."}
              </p>
            </div>
          ) : (
            <div className={s.preview}>
              <p className={s.previewTitle}>A mensagem que chega no WhatsApp da loja</p>
              <div className={s.chat}>
                <p className={s.chatHead}><span aria-hidden="true" />{STORE.name}</p>
                <p className={`${s.bubble} ${s.bubbleOut}`}>{message}</p>
              </div>
              <p className={s.small}>Numa loja de verdade, o botão abre a conversa com a mensagem pronta. Aqui é uma demonstração, então o teste vai para a NexuSync.</p>
              <a
                className={`${s.btn} ${s.btnPit} ${s.btnWide}`}
                href={waLink(`Testei a demonstração da Vitrine 18. A mensagem do pedido seria: "${message}"`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Enviar este teste para a NexuSync</span>
                <em aria-hidden="true"><Arrow /></em>
              </a>
              <button type="button" className={s.textBtn} onClick={() => setPreview(false)}>Mudar a escolha</button>
            </div>
          )}

          <dl className={s.details}>
            {product.details.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </div>
      </div>

      <nav className={s.pager} aria-label="Outras peças">
        <ProductLink nav={nav} product={prev} className={s.pagerLink}>
          <small>← Anterior</small><b>{prev.name}</b>
        </ProductLink>
        <ProductLink nav={nav} product={next} className={`${s.pagerLink} ${s.pagerNext}`}>
          <small>Próxima →</small><b>{next.name}</b>
        </ProductLink>
      </nav>

      <section className={s.related}>
        <p className={s.eyebrow}>Combina com</p>
        <H2 className={s.title}>Para levar <em>junto.</em></H2>
        <LitGrid label="Peças que combinam" className={s.relatedGrid}>
          {related.map((p, i) => (
            <li key={p.id} className={s.cell} data-sold={p.soldOut ? "true" : "false"} style={{ "--i": i } as React.CSSProperties}>
              <ShopCard product={p} nav={nav} n={products.indexOf(p) + 1} />
            </li>
          ))}
        </LitGrid>
      </section>
    </article>
  );
}

/** Moldura da foto principal: com mouse, a foto amplia onde o ponteiro estiver. */
function ZoomFrame({ children, soldOut }: { children: React.ReactNode; soldOut: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover)").matches) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--zx", `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty("--zy", `${((e.clientY - r.top) / r.height) * 100}%`);
      el.dataset.zoom = "true";
    };
    const leave = () => { delete el.dataset.zoom; };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <div ref={ref} className={s.zoom} data-sold={soldOut ? "true" : "false"}>
      {children}
      {soldOut && <span className={s.stamp} aria-hidden="true">Esgotado</span>}
    </div>
  );
}

/* ---------------------------------------------------------------- rodapé */

function Footer({ compact }: { compact: boolean }) {
  return (
    <footer className={s.footer}>
      <div className={s.footTop}>
        <p className={s.wordmark}><span className={s.seed} aria-hidden="true" />{STORE.name}</p>
        <p>{STORE.city} · atendimento pelo WhatsApp, de segunda a sábado</p>
      </div>
      <div className={s.demoBand}>
        <p>
          <b>Esta loja é uma demonstração</b> da Vitrine 18, da NexuSync: até 18 peças, uma página para cada uma e o pedido pronto no WhatsApp. Fotos: Unsplash.
        </p>
        {!compact && (
          <Link className={`${s.btn} ${s.btnCreme}`} href="/vitrine-18">
            <span>Quero uma vitrine assim</span>
            <em aria-hidden="true"><Arrow /></em>
          </Link>
        )}
      </div>
    </footer>
  );
}
