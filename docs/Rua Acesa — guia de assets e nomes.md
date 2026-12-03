# Rua Acesa: guia de assets e nomes

Como preparar no Blender os pacotes da Rua Acesa para que a rua se monte sozinha no site. O código lê os **prefixos** (o que é a peça), os **sufixos de papel** (a parte que acende, gira ou sobe) e os **pontos** (posições que você arrasta no Blender).

- Montar: `node tools/rua-blender/montar_rua2.mjs` (só conferir, sem gerar: `--conferir`).
- Quem lê: `src/components/rua/world/nomes.ts` (regras de nome), `street-kit.ts` (carrega os pacotes e monta as fachadas), `ambiente.ts` (rua, calçada, carros, prédios, outdoors), `street.ts` (home) e `shopfront.ts` (páginas de solução).
- O kit antigo (Synty direto, `rua-kit2.glb`) saiu em 03/12/2026. A pasta `BKUP` não é lida.

---

## 1. Pacotes e pastas

Você exporta para `tools/rua-blender/assets/pacotes/{base,home,cardapio,catalogo,loja}/` (fora do Git). O script decide o que vai para o site:

| Sai em | O que leva | Quem baixa |
| --- | --- | --- |
| `public/rua/models/rua-base.glb` | fachadas, letreiros, calçada, ladrilhos e carros, de qualquer pasta | todas as páginas com a rua |
| `rua-home.glb` | outdoors, prédios de escritório, semáforo, lixo, barreira | home |
| `rua-catalogo.glb`, `rua-cardapio.glb`, `rua-loja.glb` | só quando houver peças só daquela página | a página |

- **Um arquivo, uma peça.** O nome do arquivo é o nome da peça, e tudo o que estiver dentro (térreo, andares, portas, vidros) vai junto. O nome dos objetos internos só importa para as partes `__papel`.
- O script corrige sozinho: acentos e maiúsculas no nome, `__` no nome do arquivo, veículo exportado 10× maior, textura sem imagem, sobra de outra peça no arquivo, o mesmo arquivo copiado em várias pastas (entra uma vez; basta salvar em uma), `_porta` com um `_` só e duas cores do mesmo andar no mesmo lugar (fica a de `ANDAR_ESCOLHIDO`, em `rua-uso.mjs`). No site, um vidro `__luz` sem UV na janela acesa da textura acende liso, no mesmo amarelo. Draco pode ficar ligado.
- **O que entra ou fica de fora** está em `tools/rua-blender/rua-uso.mjs`. Interiores (`int_`) ficam de fora até as lojas estarem montadas por dentro; mesinha, cadeira e caixas já aparecem na calçada.
- **Mesmo nome na base e na página:** vale o da página.
- Cada peça entra **uma vez**. Quem repete (postes, árvores, sobrados) é o código ou a `cena`, com cópias ligadas (Alt+D).
- O script grava `public/rua/models/rua-pacotes.json`, que diz ao site o que existe.

## 2. Regras de exportação

**No Blender, antes de exportar:**
1. **Metros, Z para cima** (padrão do Blender). Uma porta tem uns 2,2 m.
2. **Aplicar escala e rotação** (Ctrl+A → All Transforms) sempre que der.
3. **Frente para −Y.** No site, −Y vira +Z, o lado da rua.
4. **Origem:**

   | Peça | Onde fica a origem |
   | --- | --- |
   | Fachada (`fach_`) | no chão, no meio (o código alinha a parede dos andares com a calçada) |
   | Interior (`int_`) | **a mesma da fachada** do segmento (o código põe um em cima do outro) |
   | Objeto, carro, letreiro | no chão, no centro da base |
   | Porta (`__porta`) | no alto, no rolo (ela encolhe para cima) |
   | Placa (`__placa`) | no ponto onde ela fica pendurada (gira em volta dele) |

5. **Texturas:** uma paleta compartilhada (a da Synty serve) mais uma de luz (emissive). Formato WebP. Evite textura própria por peça.

**Exportar** (File → Export → glTF 2.0):
- Formato **glTF Binary (.glb)**.
- Include: **Selected Objects** (só o que vai no pacote), com **Custom Properties** desligado.
- Transform: **+Y Up** ligado.
- Data → Mesh: **Apply Modifiers** ligado. Compressão Draco tanto faz (o script refaz com meshopt).
- Data → Material → Images: **WebP**.
- Animação: só nos arquivos de personagem (`pers_`, `anim_`).

**Teto de peso por peça** (o script avisa quando passa):

| Peça | Até |
| --- | --- |
| Fachada com andares | 4.000 triângulos |
| Interior | 3.000 |
| Objeto de calçada, rua, letreiro | 800 |
| Crescimento | 1.000 |
| Fundo | 4.000 |
| Carro | 6.000 |
| Personagem | 2.000 triângulos e cerca de 30 ossos |

---

## 3. Nomes

**Formato:** `categoria_grupo_nome_número`, em português, minúsculo, sem acento, sem espaço, sem ponto.

| Prefixo | O que é | Exemplo |
| --- | --- | --- |
| `fach_` | fachada inteira | `fach_lancheria_01` |
| `int_` | interior | `int_lancheria_01` |
| `let_` | letreiro solto (telhado, parede) | `let_hamburguer_01`, `let_barbearia_01` |
| `calc_` | calçada | `calc_poste_01`, `calc_banco_01` |
| `rua_` | rua | `rua_semaforo_01`, `rua_ponto_onibus_01` |
| `veic_` | veículo | `veic_moto_entrega_01`, `veic_carro_02` |
| `pers_` | personagem | `pers_cliente_01`, `pers_dono_01` |
| `anim_` | animação | `anim_parado`, `anim_andar`, `anim_celular` |
| `cres_` | crescimento | `cres_outdoor_01`, `cres_telao_01` |
| `fundo_` | prédio de fundo | `fundo_predio_01` |

### Fachadas e interiores: o segmento no nome

O código procura a fachada de cada loja pelo segmento. Use exatamente estes:

| Segmento | Fachada | Interior | Onde aparece |
| --- | --- | --- | --- |
| Salão | `fach_salao_01` | `int_salao_01` | home, catálogo |
| Empório | `fach_emporio_01` | `int_emporio_01` | home, catálogo |
| Lancheria | `fach_lancheria_01` | `int_lancheria_01` | home, cardápio (destaque) |
| Ferragem | `fach_ferragem_01` | `int_ferragem_01` | home, catálogo (destaque) |
| Moda | `fach_moda_01` | `int_moda_01` | home, loja virtual (destaque) |
| Seu negócio | `fach_voce_01` | `int_voce_01` | home |
| Pizzaria | `fach_pizzaria_01` | `int_pizzaria_01` | home, cardápio |
| Mercadinho | `fach_mercadinho_01` | `int_mercadinho_01` | cardápio |
| Papelaria | `fach_papelaria_01` | `int_papelaria_01` | loja virtual |
| Café | `fach_cafe_01` | `int_cafe_01` | loja virtual |

O número escolhe a variação: se houver `_01` e `_02`, o código usa a de menor número. Letreiros: `let_barber_` (as placas com nome e ícone são desenhadas pelo código). Sobre a marquise: `fach_lancheria_hamburger_01`.

**Hoje sem fachada própria:** `fach_voce_` (usa o mercadinho, com a porta de enrolar do modelo), `fach_pizzaria_` (usa o salão, na página de cardápio) e `fach_papelaria_` (não aparece). O café está sem `__luz` (vidro): o código põe uma luz de dentro atrás dos vãos. Basta exportar com esses nomes para entrarem.

**Andares:** objetos com `Stack` ou `andar` no nome acendem com a cidade, não com a loja.

**Rodas:** objetos com `roda` ou `Wheel_` no nome giram quando o carro anda, se a origem estiver no eixo.

### Partes que o código controla: `__papel`

Dois sublinhados mais o papel, em objetos **filhos** da peça (Ctrl+P no Blender). Pode haver mais de uma parte com o mesmo papel: `fach_lancheria_01__luz_02`.

| Sufixo | O código faz | Já em uso |
| --- | --- | --- |
| `__vitrine` | acende o vidro em âmbar (com interior, o vidro fica transparente e a luz vem de dentro) | sim |
| `__letreiro` | escreve o nome da loja (plano com UV ocupando a imagem toda) | sim |
| `__porta` | sobe a porta de enrolar da loja do visitante | sim |
| `__luz` | acende: vidro âmbar nas lojas, branco frio em postes e faróis, janelas no fundo, telas no crescimento | sim |
| `__placa` | vira a placa: frente "ABERTO", verso "FECHADO" | sim |
| `__tela` | passa a animação do telão | sim, em `cres_` |
| `__roda` | gira as rodas | sim (ou `roda` no nome) |

Exemplo:

```text
fach_lancheria_01
├── fach_lancheria_01__vitrine
├── fach_lancheria_01__letreiro
├── fach_lancheria_01__luz
├── fach_lancheria_01__placa
└── ponto_pino
```

Nas fachadas, `__luz` é o vidro: apagado quando a loja está fechada, âmbar quando acende (usa a textura de luz do modelo). Sem `__letreiro`, o código põe uma placa com o nome na faixa da loja. Sem `__porta`, desenha a porta de enrolar do visitante na medida do vidro.

---

## 4. Pontos: posições que você arrasta no Blender

Objetos vazios (Add → Empty → Plain Axes) com nome `ponto_`. O código lê a posição deles.

**Dentro de uma fachada** (filho dela, acompanha a loja aonde ela for):

| Nome | O que marca |
| --- | --- |
| `ponto_pino` | onde fica a ponta do pino da busca (o código garante que ele fique acima e à frente da placa). Sem ele, o pino fica sobre a placa |

**Soltos no pacote `home`:**

| Nome | O que marca |
| --- | --- |
| `ponto_lote_<segmento>` | o meio da frente de uma loja na quadra (ex.: `ponto_lote_lancheria`). A frente continua virada para a rua |
| `ponto_camera_<capítulo>` e `ponto_alvo_<capítulo>` | de onde a câmera olha e para onde. Capítulos: `hero`, `dor`, `solucoes`, `rua` ("Acenda a Rua"), `gestao`, `crescimento`, `projetos`, `final` (o método gira sozinho em volta da sua loja) |
| `ponto_cliente_inicio`, `ponto_cliente_fim` | trajeto do cliente. Reservado para quando houver personagens |

Se você mover o lote `voce`, as câmeras dos capítulos dor, método, gestão e final acompanham sozinhas.

**Soltos num pacote de página** (catálogo, cardápio, loja): a loja em destaque fica no centro, com a frente em (0, 0).

| Nome | O que marca |
| --- | --- |
| `ponto_camera_longe`, `ponto_camera_perto` | câmera no topo da página e depois de rolar |
| `ponto_alvo` | para onde a câmera olha |

**Medidas da quadra hoje** (x do meio de cada loja; a frente em y = 0; calçada até y = −3,2; rua até −13,2, 14 cm mais baixa; calçada em frente até −15,9; depois, a praça):

| Empório | Salão | Lancheria | Ferragem | Moda | Seu negócio | Café (concorrente) |
| --- | --- | --- | --- | --- | --- | --- |
| −18,31 | −11,29 | −5,97 | 1,70 | 9,37 | 14,69 | 20,01 |

Sem `ponto_lote_`, as lojas ficam encostadas nessa ordem, medidas pela parede de cada fachada.

---

## 5. A `cena`: montar a rua arrastando

Um Empty chamado **`cena`** no pacote (`home` ou de página). Tudo que for filho dele entra no site **exatamente onde está** no Blender: postes, árvores, bancos, carros parados, prédios de fundo, outdoor.

- Use cópias ligadas (Alt+D) das peças da biblioteca: o peso não aumenta.
- **Lojas não entram na `cena`:** elas são colocadas pelo código (ou pelos `ponto_lote_`), porque acendem, abrem e levam às soluções.
- Com `cena`, o código para de pôr os objetos que hoje estão fixos no código (postes, árvores, vasos, prédios de fundo, outdoor e telão).
- Postes: um filho `__luz` na lâmpada ganha brilho branco frio e uma poça de luz no chão.
- Crescimento: `cres_outdoor_01__letreiro` recebe "NÃO BASTA ESTAR ONLINE"; `cres_telao_01__tela` passa a animação. Os dois acendem no capítulo do crescimento.

---

## 6. Personagens e carros

> **Desde 03/12/2026 a rua usa pins no lugar de personagens** (`rua/world/pins.ts`). As regras abaixo ficam guardadas para o dia em que houver personagens; hoje nada delas é necessário. O interior da sua loja é montado no código (`efeitos.ts`) com `int_mercado_prateleira_01`, `int_loja_balcao_02` e `int_ferragem_caixa_01`.

- **De 3 a 5 personagens**, cada um com função: o cliente com o celular aceso, o dono atrás do balcão e 2 ou 3 pedestres no crescimento.
- **Um esqueleto só para todos**, com os mesmos nomes de ossos. As animações (`anim_parado`, `anim_andar`, `anim_celular`) vão num arquivo à parte, que serve para todos.
- Câmera a certa distância; quem pede menos movimento no sistema vê os bonecos parados.
- **Comece com uma prova:** um personagem, três animações, andando de verdade na rua. Se não ficar bom, o plano B são bonecos estilo maquete, sem esqueleto.
- **Carros:** rodas (`__roda`) e faróis (`__luz`) como filhos. Já há carros parados e passando na pista de cá (no computador; no celular e para quem pede menos movimento, só parados).

---

## 7. Tipos de asset que ajudam a contar as histórias

| Para quê | O que buscar |
| --- | --- |
| Acender | porta de enrolar separada, placa ABERTO/FECHADO pendurada, varal de lâmpadas, luminária de fachada, letreiro neon |
| Ser encontrado | placa de rua ("Rua Acesa"), cavalete de calçada, totem com QR code |
| Pedido chegando | moto de entrega, caixa térmica, sacolas, caixas empilhadas, campainha de balcão |
| Dentro da loja | lancheria: balcão, chapa, banquetas, cardápio na parede. Pizzaria: forno a lenha. Ferragem: prateleiras de ferramentas, tintas, balcão. Moda: araras, manequins, provador. Empório: gôndolas, cestas. Salão: cadeiras e espelhos |
| Crescimento | outdoor com a face lisa (o texto vem do código), telão, banner, bandeirolas |
| Vida na rua | mesinhas na calçada, guarda-sol, banco, lixeira, bicicletário, ponto de ônibus, semáforo, toldos listrados |
| Jeito brasileiro | padaria, banca de jornal, cadeira plástica de boteco, grade na vitrine, muro com grafite |
| Fundo | prédios simples, só silhueta e janelas |

---

## 8. Conferência antes de exportar

- [ ] Peças da biblioteca com prefixo certo, minúsculo, sem acento e sem `.001` (dentro da `cena`, o `.001` das cópias não atrapalha).
- [ ] Um arquivo por peça, sem sobra de outra peça; frente para −Y; carro em metros.
- [ ] Partes com `__papel` são filhas da peça.
- [ ] Interior com a mesma origem da fachada.
- [ ] Texturas em WebP; nenhum material com textura faltando.
- [ ] Rodar `node tools/rua-blender/montar_rua2.mjs --conferir` e ler os avisos.
