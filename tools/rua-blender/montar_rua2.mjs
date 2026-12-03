// Monta os pacotes da Rua Acesa a partir do que você exporta do Blender.
//   node tools/rua-blender/montar_rua2.mjs              prepara, confere e monta os pacotes
//   node tools/rua-blender/montar_rua2.mjs --conferir   só confere (nomes, escala, peso), sem gerar
//
// Origem: tools/rua-blender/assets/pacotes/{base,home,catalogo,cardapio,loja}/*.glb (fora do Git; a pasta BKUP não é lida).
// Saída: public/rua/models/rua-<pacote>.glb + rua-pacotes.json (o índice que o site lê).
// Cada arquivo vira uma peça com o nome do arquivo. O que o site usa em cada página está em rua-uso.mjs.
// Regras de nome e de exportação: docs/Rua Acesa — guia de assets e nomes.md.
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { conferir, descrever, lerGltf, nomeDoArquivo, PACOTES, preparar } from "./pacotes-lib.mjs";
import { ANDAR_ESCOLHIDO, destino } from "./rua-uso.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..", "..");
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const SO_CONFERIR = args.includes("--conferir");
const ORIGEM = path.resolve(opt("--pacotes") ?? path.join(here, "assets", "pacotes"));
const SAIDA = path.resolve(opt("--saida") ?? path.join(root, "public", "rua", "models"));
const INDICE = path.join(SAIDA, "rua-pacotes.json");

// um comando só, com cada argumento entre aspas (no Windows o npx é um .cmd e precisa do shell)
const q = (a) => `"${String(a).replace(/"/g, '\\"')}"`;
const cli = (list) => execSync(["npx --yes @gltf-transform/cli", ...list.map(q)].join(" "), { cwd: root, stdio: ["ignore", "ignore", "inherit"] });

const arquivos = PACOTES.flatMap((p) => {
  const dir = path.join(ORIGEM, p);
  return existsSync(dir) ? readdirSync(dir).filter((f) => /\.glb$/i.test(f)).sort().map((f) => ({ pasta: p, file: path.join(dir, f) })) : [];
});
if (!arquivos.length) {
  console.error(`Nenhum .glb em ${ORIGEM}`);
  process.exit(1);
}

const nomes = new Set(arquivos.map((a) => nomeDoArquivo(a.file)));
const grupos = Object.fromEntries(PACOTES.map((p) => [p, []]));
const fora = [];
const repetidas = new Set();
let avisos = 0;
const tmp = mkdtempSync(path.join(tmpdir(), "rua-"));
try {
  for (const { pasta, file } of arquivos) {
    const r = preparar(file, nomes, ANDAR_ESCOLHIDO);
    const para = destino(pasta, r.peca);
    // o mesmo arquivo copiado em mais de uma pasta entra uma vez só
    if (para && grupos[para].some((g) => g.peca === r.peca)) { repetidas.add(r.peca); continue; }
    const aviso = conferir(r.json, path.basename(file), pasta).avisos;
    avisos += aviso.length;
    if (!para) fora.push(r.peca);
    else {
      const out = path.join(tmp, `${para}-${r.peca}.glb`);
      writeFileSync(out, r.buffer);
      grupos[para].push({ peca: r.peca, out });
    }
    console.log(`${(para ?? "(fora)").padEnd(9)} ${r.peca.padEnd(34)} ${descrever(r.json, r.peca)}`);
    for (const f of r.feito) console.log(`          ↳ ${f}`);
    for (const a of aviso) console.log(`          ⚠ ${a}`);
  }

  if (!SO_CONFERIR) {
    mkdirSync(SAIDA, { recursive: true });
    const indice = {};
    for (const p of PACOTES) {
      const out = path.join(SAIDA, `rua-${p}.glb`);
      if (!grupos[p].length) { if (existsSync(out)) unlinkSync(out); continue; }
      const merged = path.join(tmp, `_${p}.glb`);
      const pruned = path.join(tmp, `_${p}-p.glb`);
      cli(["merge", ...grupos[p].map((g) => g.out), merged, "--merge-scenes"]);
      // mantém os nós vazios: pontos e a cena
      cli(["prune", merged, pruned, "--keep-leaves", "true"]);
      // outdoors: 2048 px é mais do que a rua mostra
      if (lerGltf(pruned).images?.some((i) => i.name === "BillboardAds")) {
        cli(["resize", pruned, pruned, "--pattern", "BillboardAds", "--width", "1280", "--height", "1280"]);
        cli(["webp", pruned, pruned, "--pattern", "BillboardAds", "--quality", "78"]);
      }
      cli(["optimize", pruned, out, "--compress", "meshopt", "--texture-compress", "false",
        "--join", "false", "--flatten", "false", "--instance", "false", "--palette", "false", "--simplify", "false", "--prune", "false"]);
      const json = lerGltf(out);
      const raiz = (json.scenes?.[json.scene ?? 0]?.nodes ?? []).map((i) => json.nodes[i].name ?? "");
      indice[p] = {
        arquivo: path.basename(out),
        v: createHash("sha1").update(readFileSync(out)).digest("hex").slice(0, 10),
        kb: Math.round(statSync(out).size / 1024),
        pecas: raiz.filter((n) => n !== "cena" && !n.startsWith("ponto_")),
        pontos: raiz.filter((n) => n.startsWith("ponto_")),
        cena: raiz.includes("cena"),
      };
      console.log(`→ ${path.relative(root, out)} · ${indice[p].pecas.length} peças · ${indice[p].kb} KB`);
    }
    writeFileSync(INDICE, JSON.stringify({ pacotes: indice }, null, 2) + "\n");
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
if (repetidas.size) console.log(`\nCopiadas em mais de uma pasta (entram uma vez): ${[...repetidas].join(", ")}`);
if (fora.length) console.log(`\nFora do site por enquanto (rua-uso.mjs): ${fora.join(", ")}`);
console.log(avisos ? `${avisos} avisos (⚠). Nenhum impede a rua de funcionar.` : "Sem avisos.");
