# Gamificação e Arcade: plano e inventário de assets

Status: **planejamento** (29/11/2026). Nada aqui está implementado. Este documento serve para você decidir os jogos, aprovar os assets e só depois começarmos o código.

Regra que vem do reposicionamento: **não existe página "Desenvolvimento de jogos"**. A gamificação é um diferencial da Plataforma NexuSync, ligado a fidelização e engajamento. O `/arcade` vira a vitrine desses jogos: o lojista vê, joga e entende o que pode colocar no catálogo ou cardápio dele.

---

## 1. Duas categorias

| Categoria | Para quê | Onde aparece | Quem define regras e prêmios |
| --- | --- | --- | --- |
| **Experiências NexuSync** | Apresentar a NexuSync de um jeito memorável | Home (Rua Acesa), `/arcade` | Nós |
| **Gamificação comercial** | Trazer o cliente do lojista de volta | Catálogo, cardápio ou loja do cliente | O lojista, num painel |

---

## 2. O sistema reutilizável (nome de trabalho: NexuSync Play)

Ideia central: **um jogo = mecânica + skin + regras + recompensa**. A mecânica é escrita uma vez; o resto é configuração. Assim o mesmo "Monte seu hambúrguer" atende 30 hamburguerias sem escrever outro jogo.

### 2.1 Camadas

```
┌──────────────────────────────────────────────┐
│ Campanha (por lojista)                       │  período, prêmio, limite por pessoa, termos
├──────────────────────────────────────────────┤
│ Skin                                         │  cores, logo, sprites/modelos, sons, textos
├──────────────────────────────────────────────┤
│ Regras                                       │  dificuldade, tempo, meta, itens do catálogo
├──────────────────────────────────────────────┤
│ Mecânica (código)                            │  montar, encontrar, combinar, girar, mirar…
├──────────────────────────────────────────────┤
│ Núcleo Play                                  │  loop, entrada (toque/mouse/teclado), áudio,
│                                              │  pausa, acessibilidade, eventos, resgate
└──────────────────────────────────────────────┘
```

### 2.2 Núcleo (escrito uma vez)

- **Loop e estados:** carregando → instruções → jogando → pausa → resultado → resgate. Pausa sozinho quando a aba some.
- **Entrada:** toque primeiro (celular), mouse e teclado. Nenhuma mecânica pode depender só de arrastar ou só de teclado.
- **Renderização:** duas opções, por jogo:
  - **2D (Canvas 2D / pixel art):** leve, carrega rápido em 4G. Padrão para jogos dentro de cardápios e catálogos.
  - **3D (three/R3F, low-poly):** para o `/arcade` e a home, que já carregam three. Sempre com `dynamic`, fora do caminho crítico.
- **Áudio:** sons suaves e musicais (mesma linha do `sfx_suave.py`), mudos por padrão até o primeiro toque, botão de som sempre visível.
- **Acessibilidade:** `prefers-reduced-motion` reduz efeitos; todo jogo tem uma versão "sem jogar" (ex.: ver o cupom respondendo uma pergunta) para quem não pode ou não quer jogar.
- **Eventos:** `play_start`, `play_finish`, `play_win`, `reward_claim` via `trackAnalyticsEvent()`. Sem dados pessoais nos eventos.
- **Resgate:** o prêmio vira um código curto (mesmo alfabeto dos pedidos, sem 0/O e 1/I) e um botão "Usar no pedido" que já leva para o carrinho/WhatsApp com o código.

### 2.3 Configuração de um jogo (exemplo)

```ts
// src/data/play/hamburgueria-exemplo.ts (planejado)
export const campanha = {
  mecanica: "montar",                 // qual mecânica do núcleo
  skin: "burger-pixel",               // pacote de sprites, cores e sons
  regras: { tempo: 45, meta: 3, receitas: ["x-salada", "x-bacon"] }, // ligadas aos itens do cardápio
  premio: { tipo: "cupom", valor: "10%", minimo: 3000, validadeDias: 7 },
  limite: { porPessoa: 1, porDia: 1 },
  periodo: { inicio: "2026-12-01", fim: "2026-12-31" },
  termos: "Válido para pedidos pelo cardápio online. Não cumulativo.",
};
```

### 2.4 Anti-abuso (obrigatório antes de usar com prêmio real)

- Resultado validado no servidor (o navegador manda a sequência de jogadas, o servidor confere).
- Limite por pessoa via telefone informado no resgate + limite por IP.
- Cupom só vale uma vez e expira.
- O prêmio é sempre definido pelo lojista e aparece antes de jogar. Nada de "ganhe até R$ 500" sem regra clara.

### 2.5 Painel do lojista (módulo da plataforma, depois)

Ligar/desligar campanha, escolher prêmio e período, ver quantos jogaram, ganharam e **usaram o cupom no pedido**. Esta última métrica é a que prova valor. Entra como aba no mesmo painel de Pedidos/Estoque/Resultados.

---

## 3. Mecânicas candidatas e jogos

Cada mecânica rende vários jogos. Marque na coluna **Decisão**: `sim`, `não` ou `depois`.

| # | Mecânica | Jogo de vitrine no /arcade | Segmentos | 2D ou 3D | Esforço | Decisão |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | **Montar** (empilhar ingredientes na ordem certa contra o tempo) | Monte seu hambúrguer · Pizza perfeita · Monte o açaí | Hamburguerias, pizzarias, açaí | 2D pixel | Médio | |
| M2 | **Encontrar** (achar itens escondidos numa cena) | Caça às ferramentas · Caça às ofertas | Ferragens, lojas, catálogos | 2D ou 3D | Médio | |
| M3 | **Girar** (roleta com prêmios definidos) | Roleta da casa (já existe: PulseSpin) | Todos | 2D | Baixo (adaptar) | |
| M4 | **Memória** (pares de cartas com produtos) | Memória do cardápio (já existe: Memory Matrix) | Todos | 2D | Baixo (adaptar) | |
| M5 | **Quiz** (3 a 5 perguntas sobre a loja/produtos) | Quanto você conhece a casa? | Todos | 2D | Baixo | |
| M6 | **Acender** (iluminar fachadas para descobrir soluções) | **Acenda a Rua** (experiência NexuSync) | Institucional | 3D low-poly | Alto | |
| M7 | **Raspadinha** (raspar para revelar o prêmio) | Raspadinha da semana | Todos | 2D | Baixo | |
| M8 | **Arcade clássico com skin** (nave, quebra-blocos) | VoxelVaders, Pulse Arkanoid (já existem) | Campanhas de marca | 3D/2D | Baixo (já existem) | |

**Recomendação de ordem:** M3 e M4 primeiro (já existem, só precisam passar para o núcleo Play com skin e resgate), depois M1 (o mais vendável para food service, que é o segmento piloto), depois M2 (ferragem/Total Lar), por último M6 (institucional, maior esforço).

### Jogos atuais do /arcade e o que fazer com eles

| Jogo atual | Rota | Proposta | Decisão |
| --- | --- | --- | --- |
| VoxelVaders 3D | `/voxelvaders` | Manter como "arcade clássico com skin" | |
| Pulse Arkanoid | `/pulse-arkanoid`, `/arknoid` | Manter um só (duas rotas parecidas) | |
| Cyber Tarot | `/cyber-tarot` | Sem ligação com comércio: tirar do /arcade ou manter só como portfólio | |
| PulseSpin | `/pulsespin` | Base da M3 (roleta) | |
| Memory Matrix | `/memory` | Base da M4 (memória) | |

---

## 4. A nova página /arcade (estrutura planejada)

1. **Hero:** "Dê ao cliente mais um motivo para voltar." + "Jogue agora" e "Quero no meu cardápio".
2. **Jogue por segmento:** abas Hamburgueria · Pizzaria · Ferragem · Loja. Cada aba abre o jogo com a skin do segmento.
3. **Como funciona no seu negócio:** campanha → cliente joga → ganha cupom → usa no pedido → você vê no painel.
4. **Você define:** prêmio, período, limite. Sem promessa de resultado.
5. **Acenda a Rua** (quando existir) como experiência institucional.
6. CTA para `/contato?interest=crescimento`.

Copy e posicionamento seguem a regra "criatividade no título, objetividade no apoio". Nada de "aumente suas vendas em X%".

---

## 5. Inventário de assets

### 5.1 O que já encontrei (levantamento automático, confira)

Pasta base: `D:\projetos\@NexuSync\City` e `C:\@sites\nexusync\public`.

| ID | Pacote | Tipo | Onde está | Licença | Crédito obrigatório | Uso possível | Decisão |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A01 | Rua Acesa (kit próprio) | 3D low-poly (GLB) | `public/rua/models/rua-kit.glb` | Nosso | Não | Home, M6 Acenda a Rua | em uso |
| A02 | Exports da cidade (prédios, árvores, ruas, banco, poste) | 3D low-poly (GLB/Blend) | `City/Exports` (19 arquivos) | Verificar origem de cada um | Verificar | M6, cenários 3D do /arcade | |
| A03 | KayKit City Builder Bits 1.0 | 3D low-poly | `City/KayKit_City_Builder_Bits_1.0_FREE` (296 arquivos) | **CC0** | Não | M2 3D, M6, cenários | |
| A04 | Cenji Urban Street Props Mega Pack | 3D props urbanos (FBX/GLB, 120 GLB) | `City/Cenji_Urban_Street_Props_Mega_Pack_FREE` | Uso comercial permitido, modificação permitida (ler o restante) | Ler licença | Props da rua, M2 "caça" | |
| A05 | 72 Low Poly Cars Set | 3D carros | `City/72-low_poly_cars_set` | **Sem arquivo de licença**: confirmar | ? | Trânsito da rua | |
| A06 | LowPoly City Traffic Lite | 3D trânsito | `City/LowPoly_City_Traffic_Lite_FREE` | Ver `README.txt` | ? | Trânsito da rua | |
| A07 | City Game Ready Free (CG Lads) | 3D cidade | `City/city_game_ready_free` | **CC-BY-4.0** | **Sim**, creditar CG Lads | Cenário | |
| A08 | Low Poly City Game-Ready (costoWRLD) | 3D cidade | `City/low_poly_city_game-ready` | **CC-BY-4.0** | **Sim** | Cenário | |
| A09 | Modern Night Building (Ishxxn) | 3D prédio noturno | `City/modern_night_building_game-ready` | **CC-BY-4.0** | **Sim** | Fachada da Rua | |
| A10 | Neon Alley Cyberpunk Street Kit Pro | 3D kit de rua | `City/neon-alley-cyberpunk-street-kit-pro` (1.776 arquivos) | Royalty-free próprio, **não é CC**: ler restrições | Ler | Cenários noturnos | |
| A11 | FREE VERSION 65 MODELS | 3D | `City/FREE_VERSION_65_MODELS` | Licença restritiva (proíbe redistribuir): ler se permite uso em site | Ler | ? | |
| A12 | Cidades OBJ/FBX (Dandong, Liupanshui) | 3D mapas reais | `City/*.obj`, `*.fbx` | Origem desconhecida | ? | Provavelmente não usar | |
| A13 | Fotos de produtos da lancheria | Foto | `public/images/lanchonete` | Ver `src/components/lanchonete/FOTOS.md` | Ver | Skins de M1/M4 | |
| A14 | Fotos de produtos da ferragem | Foto | `public/images/ferragem` | Ver `src/components/ferragem/FOTOS.md` | Ver | Skins de M2/M4 | |
| A15 | Jogos atuais (Voxel, Arkanoid, Tarot, Spin, Memory) | Código + arte procedural | `src/components/games` | Nosso | Não | M3, M4, M8 | em uso |

**Não encontrei pixel art** nas pastas varridas (busquei `.aseprite`, `.ase`, `spritesheet`, `tileset` até 4 níveis). Se os assets de pixel art estão em outro disco ou pasta, me diga onde que eu completo a tabela.

**Atenção a licenças:** A07, A08 e A09 exigem crédito visível (dá para pôr numa página `/creditos` linkada no rodapé do /arcade). A05, A06, A11 e A12 precisam de confirmação antes de qualquer uso público. Até lá, ficam fora do site.

### 5.2 Modelo para catalogar o que falta

Copie uma linha por pacote:

| ID | Pacote | Tipo (3D low-poly · pixel art · UI · som · foto) | Onde está | Licença | Crédito obrigatório | Paleta compatível com a marca? (azul-noite/âmbar, sem lima e sem roxo) | Uso possível (mecânica/jogo) | Decisão |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A16 | | | | | | | | |

### 5.3 Padrões para entrar no site

- **3D:** GLB com Draco/meshopt, texturas em atlas, até ~1,5 MB por cena de jogo; só carrega quando o jogo abre.
- **Pixel art:** spritesheet PNG + JSON de frames, escala inteira (2x, 3x), `image-rendering: pixelated`.
- **Som:** OGG + MP3, até 40 KB por efeito, mudo por padrão.
- **Paleta:** skins de lojistas usam a cor do lojista; skins NexuSync seguem a marca (sem lima e sem roxo).
- **Pasta planejada:** `public/play/<skin>/` com um `manifest.json` por skin (sprites, sons, cores, créditos).

---

## 6. Decisões que preciso de você

1. Quais mecânicas entram na primeira leva (tabela da seção 3)?
2. Os jogos atuais que não falam com comércio (Cyber Tarot) saem do /arcade?
3. Onde estão os assets de pixel art?
4. Prêmios reais desde o piloto (lancheria) ou primeiro só "jogar por diversão" para medir interesse?
5. O /arcade continua indexado no Google ou vira página de apoio (noindex) linkada da Plataforma?

## 7. Fases sugeridas (depois das decisões)

1. **Núcleo Play + M3 e M4 com skin e resgate** (reaproveita PulseSpin e Memory).
2. **Novo /arcade** com abas por segmento.
3. **M1 Montar** para a lancheria piloto, com prêmio real e validação no servidor.
4. **Aba "Campanhas" no painel** (jogaram, ganharam, usaram no pedido).
5. **M2 Encontrar** (ferragem) e **M6 Acenda a Rua**.
