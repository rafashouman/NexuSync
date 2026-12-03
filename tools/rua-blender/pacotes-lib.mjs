// Leitura e conferência dos pacotes da Rua Acesa, sem dependências: lê o JSON de dentro do .glb e confere
// nomes, transformações, tamanho e peso de cada peça. Usado por montar_rua2.mjs e por scripts/test-rua-nomes.cjs.
// Regras: docs/Rua Acesa — guia de assets e nomes.md. As listas abaixo são as mesmas de src/components/rua/world/nomes.ts.
import { readFileSync } from "node:fs";
import path from "node:path";

export const PREFIXOS = ["fach", "int", "let", "calc", "rua", "veic", "pers", "anim", "cres", "fundo"];
export const PAPEIS = ["vitrine", "letreiro", "porta", "luz", "placa", "tela", "roda"];
export const SEGMENTOS = ["salao", "emporio", "lancheria", "ferragem", "moda", "voce", "pizzaria", "mercadinho", "papelaria", "cafe"];
export const CAPITULOS = ["hero", "dor", "solucoes", "rua", "metodo", "gestao", "crescimento", "projetos", "final"];
export const PACOTES = ["base", "home", "catalogo", "cardapio", "loja"];

/** Teto de triângulos por categoria. */
export const TETO = { fach: 4000, int: 3000, let: 600, calc: 800, rua: 800, cres: 1000, fundo: 1500, veic: 9500, pers: 2000, anim: Infinity };

/** Mesma leitura de nomes.ts (lerNome). */
export function lerNome(nome) {
  const n = nome.toLowerCase();
  if (n.startsWith("ponto_")) return { categoria: null, papel: null, ponto: n.slice(6).replace(/_?\d+$/, "").replace(/_$/, ""), dono: "" };
  const m = /^(.*?)__([a-z]+?)(?:_?\d+)?$/.exec(n);
  const papel = m && PAPEIS.includes(m[2]) ? m[2] : null;
  const dono = papel && m ? m[1] : n;
  const head = dono.split("_")[0];
  return { categoria: PREFIXOS.includes(head) ? head : null, papel, ponto: null, dono };
}

/** Pontos que cada tipo de pacote entende. */
export function pontoValido(ponto, pacote) {
  if (pacote === "home") {
    if (ponto.startsWith("lote_")) return SEGMENTOS.includes(ponto.slice(5));
    if (ponto.startsWith("camera_") || ponto.startsWith("alvo_")) return CAPITULOS.includes(ponto.split("_").slice(1).join("_")) && !ponto.endsWith("metodo");
    return ponto === "cliente_inicio" || ponto === "cliente_fim";
  }
  if (pacote === "base") return false;
  return ["camera_longe", "camera_perto", "alvo"].includes(ponto);
}

/** O JSON de um .glb (ou de um .gltf). */
export function lerGltf(file) {
  const buf = readFileSync(file);
  if (path.extname(file).toLowerCase() === ".gltf") return JSON.parse(buf.toString("utf8"));
  if (buf.toString("ascii", 0, 4) !== "glTF") throw new Error(`${path.basename(file)} não é um .glb`);
  const len = buf.readUInt32LE(12);
  return JSON.parse(buf.toString("utf8", 20, 20 + len));
}

// ---------- matrizes (só o necessário para medir as peças) ----------
const IDENT = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function trs(node) {
  if (node.matrix) return node.matrix;
  const [x, y, z, w] = node.rotation ?? [0, 0, 0, 1];
  const [sx, sy, sz] = node.scale ?? [1, 1, 1];
  const [tx, ty, tz] = node.translation ?? [0, 0, 0];
  return [
    (1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0,
    2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0,
    tx, ty, tz, 1,
  ];
}
function mul(a, b) {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
}
const apply = (m, [x, y, z]) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];

/** Caixa (em metros, Y para cima) e triângulos de um nó com tudo o que está embaixo dele. */
export function medir(json, index, parent = IDENT) {
  const node = json.nodes[index];
  const m = mul(parent, trs(node));
  const box = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] };
  let tris = 0;
  if (node.mesh !== undefined) {
    for (const p of json.meshes[node.mesh].primitives) {
      const pos = json.accessors[p.attributes.POSITION];
      tris += Math.floor((p.indices !== undefined ? json.accessors[p.indices].count : pos.count) / 3);
      if (!pos.min || !pos.max) continue;
      for (const cx of [pos.min[0], pos.max[0]]) for (const cy of [pos.min[1], pos.max[1]]) for (const cz of [pos.min[2], pos.max[2]]) {
        const v = apply(m, [cx, cy, cz]);
        for (let j = 0; j < 3; j++) { box.min[j] = Math.min(box.min[j], v[j]); box.max[j] = Math.max(box.max[j], v[j]); }
      }
    }
  }
  for (const c of node.children ?? []) {
    const sub = medir(json, c, m);
    tris += sub.tris;
    for (let j = 0; j < 3; j++) { box.min[j] = Math.min(box.min[j], sub.box.min[j]); box.max[j] = Math.max(box.max[j], sub.box.max[j]); }
  }
  return { box, tris };
}

const tamanho = (box) => box.min[0] === Infinity ? [0, 0, 0] : box.max.map((v, j) => v - box.min[j]);
const fmt = (v) => v.toFixed(2).replace(".", ",");
const quase = (a, b) => Math.abs(a - b) < 1e-3;

function descendentes(json, index, out = []) {
  for (const c of json.nodes[index].children ?? []) { out.push(c); descendentes(json, c, out); }
  return out;
}

/**
 * Confere um arquivo de um pacote. Devolve as peças da biblioteca, os pontos soltos, quantos objetos há na cena
 * e os avisos (texto pronto para mostrar).
 */
export function conferir(json, arquivo, pacote) {
  const avisos = [];
  const pecas = [];
  const pontos = [];
  let cena = 0;
  const aviso = (quem, texto) => avisos.push(`${arquivo} · ${quem}: ${texto}`);
  const raiz = json.scenes?.[json.scene ?? 0]?.nodes ?? [];

  for (const img of json.images ?? []) {
    const kb = img.bufferView !== undefined ? json.bufferViews[img.bufferView].byteLength / 1024 : 0;
    if (img.mimeType !== "image/webp" && kb > 256) aviso(`textura ${img.name ?? "?"}`, `${img.mimeType} com ${kb.toFixed(0)} KB; exporte as imagens em WebP`);
  }

  for (const i of raiz) {
    const node = json.nodes[i];
    const nome = node.name ?? `(sem nome #${i})`;
    const info = lerNome(nome);

    if (nome === "cena") {
      const filhos = node.children ?? [];
      cena += filhos.length;
      for (const c of filhos) {
        const cn = json.nodes[c].name ?? "";
        const ci = lerNome(cn);
        if (ci.categoria === "fach" || ci.categoria === "int") aviso(`cena/${cn}`, "lojas e interiores não entram na cena (o código coloca; use ponto_lote_)");
        else if (!ci.categoria && !ci.ponto) aviso(`cena/${cn}`, "sem prefixo conhecido");
      }
      continue;
    }

    if (info.ponto !== null) {
      pontos.push(nome);
      if (!pontoValido(info.ponto, pacote)) aviso(nome, pacote === "base" ? "pontos soltos vão no pacote da página (home, catalogo, cardapio, loja)" : "ponto desconhecido para este pacote");
      continue;
    }

    pecas.push(nome);
    if (nome !== nome.toLowerCase() || /[^a-z0-9_]/.test(nome)) aviso(nome, "use só minúsculas, números e _ (sem acento, espaço ou ponto; o .001 do Blender vira 001 no site)");
    if (!info.categoria) { aviso(nome, `sem prefixo conhecido (${PREFIXOS.map((p) => p + "_").join(", ")})`); continue; }
    if (info.papel) aviso(nome, `parte com __${info.papel} solta na raiz; ela precisa ser filha da peça`);

    const s = node.scale ?? [1, 1, 1];
    const r = node.rotation ?? [0, 0, 0, 1];
    if (info.categoria !== "anim" && info.categoria !== "pers") {
      if (!s.every((v) => quase(v, 1))) aviso(nome, `escala ${s.map((v) => +v.toFixed(3)).join(" × ")}; aplique a escala no Blender (Ctrl+A)`);
      if (!(quase(r[0], 0) && quase(r[1], 0) && quase(r[2], 0))) aviso(nome, "rotação não aplicada; aplique no Blender (Ctrl+A) e deixe a frente para −Y");
    }

    const { box, tris } = medir(json, i);
    const h = tamanho(box)[1];
    if (tris > (TETO[info.categoria] ?? 500)) aviso(nome, `${tris} triângulos (teto ${TETO[info.categoria]})`);
    if (info.categoria === "fach" && box.min[0] !== Infinity) {
      if (h < 0.5) aviso(nome, `altura de ${fmt(h)} m; parece exportada em centímetros`);
      else if (h > 60) aviso(nome, `altura de ${fmt(h)} m; grande demais`);
    }
    for (const c of descendentes(json, i)) {
      const cn = json.nodes[c].name ?? "";
      if (cn.includes("__") && !lerNome(cn).papel) aviso(cn, `papel desconhecido (${PAPEIS.map((p) => "__" + p).join(", ")})`);
    }
  }
  return { pecas, pontos, cena, avisos };
}

/** Resumo de uma peça para o relatório (tamanho, triângulos e partes). */
export function descrever(json, nome) {
  const i = json.nodes.findIndex((n) => n.name === nome);
  if (i < 0) return "";
  const { box, tris } = medir(json, i);
  const [w, h, d] = tamanho(box);
  const partes = [...new Set(descendentes(json, i).map((c) => lerNome(json.nodes[c].name ?? "").papel).filter(Boolean))];
  const pontos = descendentes(json, i).map((c) => lerNome(json.nodes[c].name ?? "").ponto).filter(Boolean);
  return `${fmt(w)} × ${fmt(h)} × ${fmt(d)} m · ${tris} tri${partes.length ? " · " + partes.map((p) => "__" + p).join(" ") : ""}${pontos.length ? " · ponto_" + pontos.join(" ponto_") : ""}`;
}

// ---------- preparar: um arquivo, uma peça ----------
/** Nome da peça a partir do nome do arquivo: minúsculo, sem acento, "__" vira "_". */
export function nomeDoArquivo(arquivo) {
  return path.basename(arquivo).replace(/\.(glb|gltf)$/i, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

/**
 * Reescreve só o JSON do .glb (a geometria e as texturas ficam iguais):
 * - o arquivo inteiro vira uma peça com o nome do arquivo (andares, portas e vidros juntos);
 * - raízes que são outra peça da biblioteca (sobras da exportação) saem;
 * - cópias no mesmo lugar (duas cores do mesmo andar) ficam só com a escolhida em rua-uso.mjs, ou a última;
 * - "fach_x_01_porta" vira "fach_x_01__porta" (os papéis da fachada com um _ só também valem);
 * - pontos de um arquivo de peça (ponto_pino) acompanham a peça;
 * - veículos exportados 10× maiores voltam ao tamanho certo;
 * - texturas sem imagem (normal perdida na exportação) saem do material.
 * Pontos soltos de câmera e de lote e a "cena" continuam na raiz. Devolve o buffer pronto e o que foi feito.
 */
export function preparar(file, outrasPecas = new Set(), manter = {}) {
  const buf = readFileSync(file);
  const len = buf.readUInt32LE(12);
  const json = JSON.parse(buf.toString("utf8", 20, 20 + len));
  const resto = buf.subarray(20 + len);
  const peca = nomeDoArquivo(file);
  const feito = [];

  const semImagem = (t) => { const x = json.textures?.[t.index]; return !x || (x.source === undefined && x.extensions?.EXT_texture_webp?.source === undefined); };
  for (const m of json.materials ?? []) {
    for (const [obj, k] of [[m, "normalTexture"], [m, "occlusionTexture"], [m, "emissiveTexture"], [m.pbrMetallicRoughness ?? {}, "baseColorTexture"], [m.pbrMetallicRoughness ?? {}, "metallicRoughnessTexture"]]) {
      if (obj[k] && semImagem(obj[k])) { delete obj[k]; feito.push(`${k} sem imagem, removida`); }
    }
  }

  const cena = json.scenes[json.scene ?? 0];
  const ficam = [];
  const dentro = [];
  for (const i of cena.nodes) {
    const n = json.nodes[i].name ?? "";
    const ponto = lerNome(n).ponto;
    if (n === "cena" || /^(camera|alvo|lote|cliente)/.test(ponto ?? "")) { ficam.push(i); continue; }
    if (ponto !== null) { dentro.push(i); continue; }
    const limpo = nomeDoArquivo(n);
    if (cena.nodes.length > 1 && limpo !== peca && outrasPecas.has(limpo)) { feito.push(`sobra "${n}" removida`); continue; }
    dentro.push(i);
  }
  // cópias no mesmo lugar
  const chave = (i) => { const n = json.nodes[i]; return n.mesh === undefined ? null : JSON.stringify([medir(json, i).box, json.meshes[n.mesh].primitives.map((p) => json.accessors[p.attributes.POSITION].count)]); };
  const porLugar = new Map();
  for (const i of dentro) { const k = chave(i); if (k) porLugar.set(k, [...(porLugar.get(k) ?? []), i]); }
  for (const iguais of porLugar.values()) {
    if (iguais.length < 2) continue;
    const fica = iguais.find((i) => json.nodes[i].name === manter[peca]) ?? iguais.at(-1);
    for (const i of iguais) if (i !== fica) { dentro.splice(dentro.indexOf(i), 1); feito.push(`"${json.nodes[i].name}" no mesmo lugar de "${json.nodes[fica].name}", removida`); }
  }
  for (const n of json.nodes) {
    const m = new RegExp(`^${peca}_(${PAPEIS.join("|")})$`).exec(n.name ?? "");
    if (m) n.name = `${peca}__${m[1]}`;
  }

  if (dentro.length) {
    for (const i of dentro) if (json.nodes[i].name === peca) json.nodes[i].name = `${peca}_corpo`;
    // peça sobrando deslocada: o conjunto fica como está (as partes já estão no lugar umas das outras)
    const wrap = { name: peca, children: dentro };
    const caixa = dentro.map((i) => medir(json, i).box).filter((b) => b.min[0] !== Infinity);
    const maior = Math.max(...[0, 2].map((k) => Math.max(...caixa.map((b) => b.max[k])) - Math.min(...caixa.map((b) => b.min[k]))));
    if (peca.startsWith("veic_") && maior > 12) {
      const s = maior > 120 ? 0.01 : 0.1;
      wrap.scale = [s, s, s];
      feito.push(`veículo de ${maior.toFixed(0)} m, reduzido para ${(maior * s).toFixed(1).replace(".", ",")} m`);
    }
    json.nodes.push(wrap);
    ficam.push(json.nodes.length - 1);
  }
  cena.nodes = ficam;

  let txt = Buffer.from(JSON.stringify(json));
  txt = Buffer.concat([txt, Buffer.alloc((4 - (txt.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(20);
  head.write("glTF", 0, "ascii");
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(20 + txt.length + resto.length, 8);
  head.writeUInt32LE(txt.length, 12);
  head.writeUInt32LE(0x4e4f534a, 16);
  return { peca, json, buffer: Buffer.concat([head, txt, resto]), feito };
}
