"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Beef,
  Check,
    Hamburger,
  IceCreamBowl,
  MessageCircle,
  Minus,
  Plus,
  Popcorn,
  Sandwich,
  Search,
  ShoppingBag,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import s from "@/components/lanchonete/lanchonete.module.css";
import {
  ADDRESS_MAX,
  MAX_QTY,
  NOTE_MAX,
  addLine,
  clearCart,
  countItems,
  fee,
  lineInfo,
  lineKey,
  orderUrl,
  setQty,
  subtotal,
  useCart50,
  type Mode,
} from "./cart50";
import { CATEGORIES, ITEMS, STORE, getCategory, money, type IconKey, type MenuItem } from "./menu50";
import c from "./cardapio50.module.css";

const ICONS: Record<IconKey, LucideIcon> = {
  burger: Hamburger,
  picanha: Beef,
  dog: Sandwich,
  sanduiche: Sandwich,
  acai: IceCreamBowl,
  batata: Popcorn,
};

/** Foto de referência do item ou, sem foto, o ícone da categoria. */
function ItemArt({ item }: { item: MenuItem }) {
  const Icon = ICONS[getCategory(item.category)!.icon];
  return (
    <div className={`${s.art} ${c.art}`}>
      {item.image ? <Image src={item.image} alt="" fill sizes="112px" /> : <Icon size={40} strokeWidth={1.5} aria-hidden="true" />}
    </div>
  );
}

const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Cardápio de uma página: escolhe na lista, revisa no pop-up e envia pelo WhatsApp. */
export function Cardapio50() {
  const [query, setQuery] = useState("");
  const [added, setAdded] = useState<{ slug: string; message: string } | null>(null);
  const [active, setActive] = useState(CATEGORIES[0].slug);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const term = normalize(query.trim());
  const sections = CATEGORIES.map((category) => ({
    category,
    items: ITEMS.filter(
      (item) => item.category === category.slug && (!term || normalize(`${item.name} ${item.description} ${category.name}`).includes(term)),
    ),
  })).filter((section) => section.items.length > 0);

  // Marca na barra a categoria que está na tela.
  useEffect(() => {
    const seen = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) seen.set(entry.target.id, entry.isIntersecting ? entry.boundingClientRect.top : Infinity);
        const visible = [...seen].filter(([, top]) => top !== Infinity).sort((a, b) => a[1] - b[1]);
        if (visible[0]) setActive(visible[0][0]);
      },
      { rootMargin: "-140px 0px -55% 0px" },
    );
    document.querySelectorAll("[data-menu-section]").forEach((section) => io.observe(section));
    return () => io.disconnect();
  }, [term]);

  function add(item: MenuItem, choices: string[]) {
    const ok = addLine(item.slug, choices);
    setAdded({ slug: item.slug, message: ok ? `${item.name} está na sacola.` : "A sacola está cheia." });
  }

  return (
    <>
      <div className={`${s.toolbar} ${c.toolbar}`} id="cardapio">
        <div className={s.wrap}>
          <div className={s.search}>
            <Search size={18} aria-hidden="true" />
            <label htmlFor="busca-cardapio" className={s.srOnly}>Buscar no cardápio</label>
            <input
              id="busca-cardapio"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar x-tudo, picanha, açaí…"
              autoComplete="off"
            />
          </div>
          <nav aria-label="Categorias do cardápio">
            <ul className={s.tabs}>
              {sections.map(({ category }) => (
                <li key={category.slug}>
                  <a href={`#${category.slug}`} aria-current={active === category.slug ? "true" : undefined}>{category.short}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      <div className={s.wrap}>
        <p className={s.srOnly} role="status">{added?.message}</p>
        {sections.length === 0 && (
          <div className={s.empty}>
            <p>Nada no cardápio com “{query.trim()}”.</p>
            <button type="button" className={s.ghost} onClick={() => setQuery("")}>Ver o cardápio inteiro</button>
          </div>
        )}
        {sections.map(({ category, items }) => (
          <section key={category.slug} id={category.slug} data-menu-section className={s.section} aria-labelledby={`titulo-${category.slug}`}>
            <h2 id={`titulo-${category.slug}`} className={s.sectionTitle}>
              <span className={s.sectionCount} aria-hidden="true">{String(items.length).padStart(2, "0")}</span>
              {category.name}
            </h2>
            <ul className={s.list}>
              {items.map((item, index) => (
                <MenuRow key={item.slug} item={item} index={index} done={added?.slug === item.slug} onAdd={add} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <CartButton onOpen={() => dialogRef.current?.showModal()} />
      <CartDialog ref={dialogRef} />
    </>
  );
}

function MenuRow({ item, index, done, onAdd }: {
  item: MenuItem;
  index: number;
  done: boolean;
  onAdd: (item: MenuItem, choices: string[]) => void;
}) {
  const groups = item.choices ?? [];
  const [choices, setChoices] = useState(() => groups.map((group) => group.options[0]));
  return (
    <li className={s.row} data-reveal data-spot style={{ "--i": index % 2 } as React.CSSProperties}>
      <ItemArt item={item} />
      <div className={s.rowText}>
        <h3>{item.name}</h3>
        <p>{item.description}</p>
        {groups.map((group, i) => (
          <label key={group.label} className={c.choice}>
            <span>{group.label}</span>
            <select
              value={choices[i]}
              onChange={(event) => setChoices((current) => current.map((value, j) => (j === i ? event.target.value : value)))}
            >
              {group.options.map((option) => <option key={option}>{option}</option>)}
            </select>
          </label>
        ))}
        <div className={s.rowFoot}>
          <span className={s.price}>{money(item.price)}</span>
          <button type="button" className={s.add} onClick={() => onAdd(item, choices)} aria-label={`Adicionar ${item.name} à sacola`}>
            {done ? <Check size={20} aria-hidden="true" /> : <Plus size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </li>
  );
}

function CartButton({ onOpen }: { onOpen: () => void }) {
  const lines = useCart50();
  if (lines.length === 0) return null;
  const count = countItems(lines);
  return (
    <>
      <div className={s.cartSpace} aria-hidden="true" />
      <div className={s.cartBar}>
        <button type="button" className={`${s.cartLink} ${c.cartButton}`} onClick={onOpen} aria-haspopup="dialog">
          <ShoppingBag size={20} aria-hidden="true" />
          <span>Ver pedido · {count} {count === 1 ? "item" : "itens"}</span>
          <strong>{money(subtotal(lines))}</strong>
        </button>
      </div>
    </>
  );
}

function CartDialog({ ref }: { ref: React.RefObject<HTMLDialogElement | null> }) {
  const lines = useCart50();
  const [mode, setMode] = useState<Mode>("entrega");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const sum = subtotal(lines);
  const delivery = fee(mode);
  const close = () => ref.current?.close();

  function send(event: React.FormEvent) {
    event.preventDefault();
    if (mode === "entrega" && address.trim().length < 5) {
      setError("Informe o endereço com rua, número e bairro.");
      document.getElementById("pedido-endereco")?.focus();
      return;
    }
    window.open(orderUrl(lines, mode, address, note), "_blank", "noopener,noreferrer");
    clearCart();
    setNote("");
    close();
  }

  return (
    <dialog
      ref={ref}
      className={c.dialog}
      aria-labelledby="sacola-titulo"
      onClick={(event) => {
        // Toque fora da caixa fecha o pop-up.
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className={c.box}>
        <div className={c.head}>
          <h2 id="sacola-titulo" className={c.title}>Seu pedido</h2>
          <button type="button" className={c.close} onClick={close} aria-label="Fechar">
            <X size={22} aria-hidden="true" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className={c.emptyCart}>
            <p>Sua sacola está vazia.</p>
            <button type="button" className={s.ghost} onClick={close}>Ver o cardápio</button>
          </div>
        ) : (
          <form onSubmit={send} noValidate className={c.form}>
            <ul className={c.lines}>
              {lines.map((line) => {
                const key = lineKey(line);
                const { item, choices, total } = lineInfo(line);
                return (
                  <li key={key} className={c.line}>
                    <div className={s.lineTop}>
                      <span className={s.lineName}>{item.name}</span>
                      <strong>{money(total)}</strong>
                    </div>
                    {choices.length > 0 && <p className={s.lineDetails}>{choices.join(" · ")}</p>}
                    <div className={c.lineActions}>
                      <div className={s.stepper} role="group" aria-label={`Quantidade de ${item.name}`}>
                        <button
                          type="button"
                          onClick={() => setQty(key, line.qty - 1)}
                          disabled={line.qty === 1}
                          aria-label={`Diminuir ${item.name}`}
                        >
                          <Minus size={18} aria-hidden="true" />
                        </button>
                        <output aria-live="polite">{line.qty}</output>
                        <button type="button" onClick={() => setQty(key, line.qty + 1)} disabled={line.qty === MAX_QTY} aria-label={`Aumentar ${item.name}`}>
                          <Plus size={18} aria-hidden="true" />
                        </button>
                      </div>
                      <button type="button" className={c.remove} onClick={() => setQty(key, 0)}>
                        <Trash2 size={18} aria-hidden="true" />
                        <span>Remover<span className={s.srOnly}> {item.name}</span></span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            <fieldset className={s.group}>
              <legend>Como você quer receber?</legend>
              <div className={s.options}>
                {([["entrega", STORE.deliveryFee === null ? "Entrega" : `Entrega (${money(STORE.deliveryFee)})`], ["retirada", "Retirar no balcão"]] as const).map(([value, label]) => (
                  <label key={value} className={s.option}>
                    <input type="radio" name="modo" checked={mode === value} onChange={() => { setMode(value); setError(""); }} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {mode === "entrega" && (
              <div className={s.field}>
                <label htmlFor="pedido-endereco">Endereço de entrega</label>
                <input
                  id="pedido-endereco"
                  value={address}
                  onChange={(event) => { setAddress(event.target.value); setError(""); }}
                  maxLength={ADDRESS_MAX}
                  autoComplete="street-address"
                  placeholder="Rua, número e bairro"
                  aria-invalid={error ? "true" : undefined}
                  aria-describedby={error ? "pedido-endereco-erro" : undefined}
                />
                {error && <p id="pedido-endereco-erro" className={s.error}>{error}</p>}
              </div>
            )}

            <div className={s.field}>
              <label htmlFor="pedido-obs">Observações (opcional)</label>
              <textarea
                id="pedido-obs"
                rows={2}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={NOTE_MAX}
                placeholder="Sem cebola, ponto da carne, troco…"
              />
            </div>

            <dl className={s.totals}>
              <div><dt>Subtotal</dt><dd>{money(sum)}</dd></div>
              <div>
                <dt>Entrega</dt>
                <dd>{mode === "retirada" ? "sem taxa na retirada" : delivery ? money(delivery) : "a combinar no WhatsApp"}</dd>
              </div>
              <div className={s.grand}><dt>Total</dt><dd>{money(sum + delivery)}</dd></div>
            </dl>

            <button type="submit" className={`${s.whats} ${s.block}`}>
              <MessageCircle size={20} aria-hidden="true" />
              Enviar pedido pelo WhatsApp<span className={s.srOnly}> (abre em nova aba)</span>
            </button>
            <p className={s.hint}>A mensagem vai pronta para {STORE.whatsappLabel}. É só tocar em enviar.</p>
          </form>
        )}
      </div>
    </dialog>
  );
}
