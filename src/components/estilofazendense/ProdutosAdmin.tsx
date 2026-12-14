"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ExternalLink, ImagePlus, Plus, Trash2, X } from "lucide-react";
import {
  listEstiloProducts, moveEstiloProduct, saveEstiloProduct, setEstiloProductActive, uploadEstiloPhoto,
  type PanelResult,
} from "@/app/actions/estiloPainel";
import { CATEGORIES, CATEGORY_LABELS, MAX_PHOTOS, MAX_PRODUCT_PHOTOS, coverOf, meters, priceLabel, productPath } from "./catalog";
import { LIMITS, slugify, toInput, type AdminProduct, type FieldErrors, type ProductInput } from "./product-form";
import { panelButton, panelInput, panelPrimary } from "./panel-ui";
import s from "./estilo.module.css";

/** Lado maior da foto reduzida no navegador e o teto do arquivo enviado (o servidor aceita até 1 MB por envio). */
const UPLOAD_SIDE = 1600;
const UPLOAD_MAX_BYTES = 900 * 1024;

export function ProdutosAdmin({ onExpired }: { onExpired: () => void }) {
  const [products, setProducts] = useState<AdminProduct[] | null>(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<AdminProduct | "novo" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const list = await listEstiloProducts();
      if (list === null) onExpired();
      else {
        setProducts(list);
        setError("");
      }
    } catch {
      setError("Não conseguimos falar com o banco de dados agora. Tente de novo em instantes.");
    }
  }, [onExpired]);

  useEffect(() => {
    const first = window.setTimeout(load, 0);
    return () => window.clearTimeout(first);
  }, [load]);

  async function run(slug: string, action: () => Promise<PanelResult>) {
    setBusy(slug);
    try {
      const result = await action();
      if (result === "expirou") onExpired();
      else await load();
    } catch {
      setError("Não deu para salvar agora. Confira a conexão e tente de novo.");
    } finally {
      setBusy(null);
    }
  }

  if (editing) {
    return (
      <ProductEditor
        product={editing === "novo" ? undefined : editing}
        onExpired={onExpired}
        onClose={async (saved) => {
          setEditing(null);
          if (saved) await load();
          window.scrollTo({ top: 0 });
        }}
      />
    );
  }

  return (
    <section aria-labelledby="produtos-titulo">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="produtos-titulo" className={`${s.display} text-4xl font-extrabold uppercase leading-none`}>Produtos</h1>
          <p className="mt-1 text-sm text-[#5B544B]">O que está aqui aparece na loja, nesta ordem. Oculte o que acabou em vez de apagar: o link continua guardado.</p>
        </div>
        <button type="button" onClick={() => setEditing("novo")} className={panelPrimary}>
          <Plus className="w-4 h-4" aria-hidden="true" /> Cadastrar móvel
        </button>
      </div>

      {error && <p role="alert" className="mt-4 p-3 bg-[#F2B705] font-bold text-sm">{error}</p>}
      {products === null && !error && <p className="mt-6 text-[#5B544B]">Carregando os produtos…</p>}

      {products && (
        <ol className="mt-6 space-y-3">
          {products.map((p, i) => (
            <li key={p.slug} className={`bg-white border-2 ${p.active ? "border-[#1E1C1A]/25" : "border-dashed border-[#1E1C1A]/25 opacity-75"} p-3 flex flex-wrap items-center gap-4`}>
              <div className="flex flex-col">
                <button type="button" disabled={i === 0 || busy !== null} onClick={() => run(p.slug, () => moveEstiloProduct(p.slug, -1))} aria-label={`Subir ${p.name}`} className="p-1 hover:bg-[#EBE3D3] disabled:opacity-30">
                  <ArrowUp className="w-4 h-4" aria-hidden="true" />
                </button>
                <button type="button" disabled={i === products.length - 1 || busy !== null} onClick={() => run(p.slug, () => moveEstiloProduct(p.slug, 1))} aria-label={`Descer ${p.name}`} className="p-1 hover:bg-[#EBE3D3] disabled:opacity-30">
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className={`${s.photoFrame} relative w-20 h-20 shrink-0`}>
                {coverOf(p) && <Image src={coverOf(p)} alt="" fill sizes="80px" className="object-contain" unoptimized />}
              </div>
              <div className="flex-1 min-w-48">
                <p className="font-bold">{p.name}</p>
                <p className="text-sm text-[#5B544B]">
                  {CATEGORY_LABELS[p.category]} · {priceLabel(p.price)}{p.width !== null ? ` · ${meters(p.width)}` : ""} · {p.colors.length} {p.colors.length === 1 ? "cor" : "cores"} · {p.photos.length} {p.photos.length === 1 ? "foto" : "fotos"}
                </p>
                <p className={`text-xs font-extrabold uppercase mt-1 ${p.active ? "text-[#1E6B34]" : "text-[#5B544B]"}`}>{p.active ? "Na loja" : "Oculto"}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {p.active && (
                  <Link href={productPath(p.slug)} target="_blank" className={panelButton}>
                    Ver <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" /><span className="sr-only"> {p.name} na loja (abre em nova aba)</span>
                  </Link>
                )}
                <button type="button" disabled={busy !== null} onClick={() => run(p.slug, () => setEstiloProductActive(p.slug, !p.active))} className={panelButton}>
                  {p.active ? "Ocultar" : "Mostrar na loja"}
                </button>
                <button type="button" onClick={() => setEditing(p)} className={panelPrimary}>Editar</button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/* ---------------------------------------------------------------- formulário */

/** Reduz a foto no navegador (celular manda 4 a 12 MB) e devolve um JPEG que cabe no envio. */
async function shrink(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return file; // formato que o navegador não abre: o servidor tenta e avisa se não der
  }
  const scale = Math.min(1, UPLOAD_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let blob: Blob | null = null;
  for (const quality of [0.86, 0.76, 0.66, 0.56]) {
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size <= UPLOAD_MAX_BYTES) break;
  }
  return blob ?? file;
}

const FIELD_ORDER: (keyof FieldErrors)[] = ["name", "slug", "category", "price", "width", "tagline", "description", "colors", "photos", "modules"];

function ProductEditor({ product, onClose, onExpired }: { product?: AdminProduct; onClose: (saved: boolean) => void; onExpired: () => void }) {
  const isNew = !product;
  const [form, setForm] = useState<ProductInput>(() => toInput(product));
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<{ done: number; total: number } | null>(null);
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  /** Mexeu no campo: o erro dele sai da tela (o servidor confere tudo de novo ao salvar). */
  const clearError = (...keys: string[]) =>
    setErrors((e) => (keys.some((k) => k in e) ? Object.fromEntries(Object.entries(e).filter(([k]) => !keys.includes(k))) : e));
  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    clearError(key);
  };
  const colorNames = form.colors.map((c) => c.name.trim()).filter(Boolean);

  function setName(name: string) {
    setForm((f) => ({ ...f, name, ...(slugTouched ? {} : { slug: slugify(name) }) }));
    clearError("name", "slug");
  }

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_PRODUCT_PHOTOS - form.photos.length;
    const list = [...files].slice(0, Math.max(0, room));
    setUploadError(files.length > room ? `Cabem mais ${room} ${room === 1 ? "foto" : "fotos"} neste produto.` : "");
    setUploading({ done: 0, total: list.length });
    for (const [i, file] of list.entries()) {
      try {
        const data = new FormData();
        data.append("foto", await shrink(file), file.name.replace(/\.[^.]+$/, "") + ".jpg");
        const result = await uploadEstiloPhoto(data);
        if (!result.ok) {
          if (result.reason === "expirou") return onExpired();
          setUploadError(`${file.name}: ${result.message}`);
        } else {
          setForm((f) => ({ ...f, photos: [...f.photos, { src: result.src, color: "" }] }));
          clearError("photos");
        }
      } catch {
        setUploadError(`${file.name}: não deu para enviar. Confira a conexão e tente de novo.`);
      }
      setUploading({ done: i + 1, total: list.length });
    }
    setUploading(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function movePhoto(index: number, delta: number) {
    setForm((f) => {
      const photos = [...f.photos];
      const target = index + delta;
      if (target < 0 || target >= photos.length) return f;
      [photos[index], photos[target]] = [photos[target], photos[index]];
      return { ...f, photos };
    });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (uploading) return;
    setSaving(true);
    setMessage("");
    try {
      const result = await saveEstiloProduct(form, isNew);
      if (result.ok) return onClose(true);
      if (result.reason === "expirou") return onExpired();
      if (result.reason === "sumiu") setMessage("Esse produto não existe mais. Volte para a lista.");
      setErrors(result.errors ?? {});
      if (result.message) setMessage(result.message);
      const first = FIELD_ORDER.find((key) => result.errors?.[key]);
      if (first) document.getElementById(`produto-${first}`)?.focus();
      else if (!result.message) setMessage("Confira os campos marcados.");
    } catch {
      setMessage("Não deu para salvar agora. Confira a conexão e tente de novo.");
    } finally {
      setSaving(false);
    }
  }

  const err = (key: keyof FieldErrors) =>
    errors[key] ? <p id={`erro-produto-${key}`} className="mt-1 text-xs font-bold text-[#B3141A]">{errors[key]}</p> : null;
  const aria = (key: keyof FieldErrors) => ({ "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `erro-produto-${key}` : undefined });
  const perColor = (name: string) => form.photos.filter((p) => !p.color || p.color === name).length;

  return (
    <form onSubmit={submit} noValidate aria-labelledby="editor-titulo" className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={() => onClose(false)} className={panelButton}>
          <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Voltar à lista
        </button>
        <h1 id="editor-titulo" className={`${s.display} text-3xl sm:text-4xl font-extrabold uppercase leading-none`}>
          {isNew ? "Cadastrar móvel" : `Editar: ${product.name}`}
        </h1>
      </div>

      <fieldset className="bg-white border-2 border-[#1E1C1A] p-5 grid md:grid-cols-2 gap-4">
        <legend className={`${s.display} px-2 text-xl font-extrabold uppercase`}>O móvel</legend>
        <div className="md:col-span-2">
          <label htmlFor="produto-name" className="block text-sm font-bold mb-1">Nome</label>
          <input id="produto-name" value={form.name} maxLength={LIMITS.name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Cozinha 2,79 m com torre quente" className={panelInput} {...aria("name")} />
          {err("name")}
        </div>
        <div className="md:col-span-2">
          <label htmlFor="produto-slug" className="block text-sm font-bold mb-1">Link do produto</label>
          <div className="flex items-stretch">
            <span className="px-2 grid place-items-center bg-[#EBE3D3] border-2 border-r-0 border-[#1E1C1A]/25 text-xs text-[#5B544B]">/lojas/estilofazendense/</span>
            <input
              id="produto-slug"
              value={form.slug}
              readOnly={!isNew}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", e.target.value.toLowerCase());
              }}
              className={`${panelInput} read-only:bg-[#F5F0E6] read-only:text-[#5B544B]`}
              {...aria("slug")}
            />
          </div>
          <p className="mt-1 text-xs text-[#5B544B]">{isNew ? "Sai do nome. Depois de salvo não muda, porque o link pode já ter ido para clientes." : "O link não muda depois de criado."}</p>
          {err("slug")}
        </div>
        <div>
          <label htmlFor="produto-category" className="block text-sm font-bold mb-1">Categoria</label>
          <select id="produto-category" value={form.category} onChange={(e) => set("category", e.target.value)} className={panelInput} {...aria("category")}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
          </select>
          {err("category")}
        </div>
        <div>
          <label htmlFor="produto-badge" className="block text-sm font-bold mb-1">Selo no card (opcional)</label>
          <input id="produto-badge" value={form.badge} maxLength={LIMITS.badge} onChange={(e) => set("badge", e.target.value)} placeholder="Ex.: Chegou na loja" className={panelInput} />
        </div>
        <div>
          <label htmlFor="produto-price" className="block text-sm font-bold mb-1">Preço (R$)</label>
          <input id="produto-price" inputMode="decimal" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="Ex.: 1.541 ou 499,90" className={panelInput} {...aria("price")} />
          <p className="mt-1 text-xs text-[#5B544B]">Vazio: aparece &quot;Preço sob consulta&quot;.</p>
          {err("price")}
        </div>
        <div>
          <label htmlFor="produto-width" className="block text-sm font-bold mb-1">Largura total (m)</label>
          <input id="produto-width" inputMode="decimal" value={form.width} onChange={(e) => set("width", e.target.value)} placeholder="Ex.: 2,79" className={panelInput} {...aria("width")} />
          <p className="mt-1 text-xs text-[#5B544B]">Usada na trena e no &quot;cabe na minha parede?&quot;. Vazio: &quot;medida com a loja&quot;.</p>
          {err("width")}
        </div>
        <div className="md:col-span-2">
          <label htmlFor="produto-tagline" className="block text-sm font-bold mb-1">Linha curta do card</label>
          <input id="produto-tagline" value={form.tagline} maxLength={LIMITS.tagline} onChange={(e) => set("tagline", e.target.value)} placeholder="Ex.: Torre, aéreo, pia de 1,20 m e balcão de cooktop" className={panelInput} {...aria("tagline")} />
          {err("tagline")}
        </div>
        <div className="md:col-span-2">
          <label htmlFor="produto-description" className="block text-sm font-bold mb-1">Descrição</label>
          <textarea id="produto-description" rows={4} value={form.description} maxLength={LIMITS.description} onChange={(e) => set("description", e.target.value)} className={panelInput} {...aria("description")} />
          {err("description")}
        </div>
        <div className="md:col-span-2">
          <label htmlFor="produto-highlights" className="block text-sm font-bold mb-1">Destaques (um por linha, até {LIMITS.highlights})</label>
          <textarea id="produto-highlights" rows={4} value={form.highlights} onChange={(e) => set("highlights", e.target.value)} placeholder={"Pronta entrega\nCuba de marmorite"} className={panelInput} />
        </div>
      </fieldset>

      <fieldset className="bg-white border-2 border-[#1E1C1A] p-5">
        <legend className={`${s.display} px-2 text-xl font-extrabold uppercase`}>Cores</legend>
        <ul id="produto-colors" tabIndex={-1} className="space-y-2">
          {form.colors.map((c, i) => (
            <li key={i} className="flex items-center gap-2">
              <label className="sr-only" htmlFor={`cor-amostra-${i}`}>Amostra da cor {i + 1}</label>
              <input id={`cor-amostra-${i}`} type="color" value={c.hex} onChange={(e) => set("colors", form.colors.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)))} className="h-10 w-12 border-2 border-[#1E1C1A]/25 bg-white p-0.5" />
              <label className="sr-only" htmlFor={`cor-nome-${i}`}>Nome da cor {i + 1}</label>
              <input
                id={`cor-nome-${i}`}
                value={c.name}
                maxLength={LIMITS.colorName}
                placeholder="Ex.: Freijó"
                onChange={(e) => {
                  const old = c.name;
                  const name = e.target.value;
                  setForm((f) => ({
                    ...f,
                    colors: f.colors.map((x, j) => (j === i ? { ...x, name } : x)),
                    // Foto marcada com a cor acompanha a troca de nome.
                    photos: f.photos.map((p) => (old && p.color === old ? { ...p, color: name } : p)),
                  }));
                  clearError("colors");
                }}
                className={panelInput}
              />
              <button
                type="button"
                disabled={form.colors.length === 1}
                onClick={() => setForm((f) => ({ ...f, colors: f.colors.filter((_, j) => j !== i), photos: f.photos.map((p) => (p.color === c.name ? { ...p, color: "" } : p)) }))}
                aria-label={`Tirar a cor ${c.name || i + 1}`}
                className="p-2 border-2 border-[#1E1C1A]/25 hover:border-[#B3141A] disabled:opacity-30"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        {form.colors.length < LIMITS.colors && (
          <button type="button" onClick={() => set("colors", [...form.colors, { name: "", hex: "#A8714A" }])} className={`${panelButton} mt-3`}>
            <Plus className="w-4 h-4" aria-hidden="true" /> Outra cor
          </button>
        )}
        {err("colors")}
      </fieldset>

      <fieldset className="bg-white border-2 border-[#1E1C1A] p-5">
        <legend className={`${s.display} px-2 text-xl font-extrabold uppercase`}>Fotos</legend>
        <p className="text-sm text-[#5B544B]">
          Até {MAX_PHOTOS} fotos por cor. Marque de qual cor é cada foto; &quot;Todas as cores&quot; aparece em todas. A primeira foto da primeira cor é a capa.
        </p>
        {colorNames.length > 0 && (
          <p className="mt-2 text-xs font-bold">
            {colorNames.map((name) => `${name}: ${perColor(name)}/${MAX_PHOTOS}`).join(" · ")}
          </p>
        )}
        <ul id="produto-photos" tabIndex={-1} className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {form.photos.map((p, i) => (
            <li key={p.src} className="border-2 border-[#1E1C1A]/20 bg-[#F5F0E6]">
              <div className={`${s.photoFrame} relative aspect-square`}>
                <Image src={p.src} alt={`Foto ${i + 1}`} fill sizes="200px" className="object-contain" unoptimized />
              </div>
              <div className="p-2 space-y-2">
                <label className="sr-only" htmlFor={`foto-cor-${i}`}>Cor da foto {i + 1}</label>
                <select id={`foto-cor-${i}`} value={p.color} onChange={(e) => set("photos", form.photos.map((x, j) => (j === i ? { ...x, color: e.target.value } : x)))} className={`${panelInput} py-1 text-xs`}>
                  <option value="">Todas as cores</option>
                  {colorNames.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
                <div className="flex justify-between">
                  <button type="button" disabled={i === 0} onClick={() => movePhoto(i, -1)} aria-label={`Passar a foto ${i + 1} para antes`} className="p-1.5 hover:bg-[#EBE3D3] disabled:opacity-30">
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => set("photos", form.photos.filter((_, j) => j !== i))} aria-label={`Tirar a foto ${i + 1}`} className="p-1.5 text-[#B3141A] hover:bg-[#EBE3D3]">
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button type="button" disabled={i === form.photos.length - 1} onClick={() => movePhoto(i, 1)} aria-label={`Passar a foto ${i + 1} para depois`} className="p-1.5 hover:bg-[#EBE3D3] disabled:opacity-30">
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </li>
          ))}
          {form.photos.length < MAX_PRODUCT_PHOTOS && (
            <li>
              <label className="flex flex-col items-center justify-center gap-2 aspect-square border-2 border-dashed border-[#1E1C1A]/40 bg-[#F5F0E6] text-sm font-bold text-center p-3 cursor-pointer hover:border-[#B3141A] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#B3141A]">
                <ImagePlus className="w-7 h-7" aria-hidden="true" />
                {uploading ? `Enviando ${uploading.done + 1} de ${uploading.total}…` : "Adicionar fotos"}
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={Boolean(uploading)} onChange={(e) => addPhotos(e.target.files)} className="sr-only" />
              </label>
            </li>
          )}
        </ul>
        <p className="min-h-5 mt-2 text-sm font-bold text-[#B3141A]" role="status">{uploadError}</p>
        {err("photos")}
      </fieldset>

      <fieldset className="bg-white border-2 border-[#1E1C1A] p-5">
        <legend className={`${s.display} px-2 text-xl font-extrabold uppercase`}>Módulos e medidas (opcional)</legend>
        <p className="text-sm text-[#5B544B]">Em centímetros. Aparece como tabela na página do móvel.</p>
        <div id="produto-modules" tabIndex={-1} className="mt-3 space-y-3">
          {form.modules.map((m, i) => {
            const update = (patch: Partial<typeof m>) => set("modules", form.modules.map((x, j) => (j === i ? { ...x, ...patch } : x)));
            return (
              <div key={i} className="grid grid-cols-2 sm:grid-cols-[1.4fr_repeat(3,0.6fr)_1.4fr_auto] gap-2 items-end p-3 bg-[#F5F0E6]">
                <label className="text-xs font-bold col-span-2 sm:col-span-1">Módulo<input value={m.name} maxLength={LIMITS.moduleName} onChange={(e) => update({ name: e.target.value })} placeholder="Torre quente" className={`${panelInput} mt-1`} /></label>
                <label className="text-xs font-bold">Altura<input inputMode="decimal" value={m.h} onChange={(e) => update({ h: e.target.value })} className={`${panelInput} mt-1`} /></label>
                <label className="text-xs font-bold">Largura<input inputMode="decimal" value={m.w} onChange={(e) => update({ w: e.target.value })} className={`${panelInput} mt-1`} /></label>
                <label className="text-xs font-bold">Prof.<input inputMode="decimal" value={m.d} onChange={(e) => update({ d: e.target.value })} className={`${panelInput} mt-1`} /></label>
                <label className="text-xs font-bold">Observação<input value={m.note} maxLength={LIMITS.moduleNote} onChange={(e) => update({ note: e.target.value })} className={`${panelInput} mt-1`} /></label>
                <button type="button" onClick={() => set("modules", form.modules.filter((_, j) => j !== i))} aria-label={`Tirar o módulo ${m.name || i + 1}`} className="p-2.5 border-2 border-[#1E1C1A]/25 bg-white hover:border-[#B3141A] justify-self-start">
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
        {form.modules.length < LIMITS.modules && (
          <button type="button" onClick={() => set("modules", [...form.modules, { name: "", h: "", w: "", d: "", note: "" }])} className={`${panelButton} mt-3`}>
            <Plus className="w-4 h-4" aria-hidden="true" /> Módulo
          </button>
        )}
        {err("modules")}
      </fieldset>

      <div className="sticky bottom-0 -mx-4 sm:mx-0 px-4 py-3 bg-[#F5F0E6]/95 border-t-2 border-[#1E1C1A] flex flex-wrap items-center gap-3">
        <button type="submit" disabled={saving || Boolean(uploading)} className={`${panelPrimary} px-6 py-3`}>
          {saving ? "Salvando…" : isNew ? "Cadastrar e mostrar na loja" : "Salvar alterações"}
        </button>
        <button type="button" onClick={() => onClose(false)} className={panelButton}>Cancelar</button>
        <p role="alert" className="text-sm font-bold text-[#B3141A]">{message}</p>
      </div>
    </form>
  );
}
