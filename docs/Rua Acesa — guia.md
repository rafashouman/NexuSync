# Rua Acesa: guia

Tudo sobre a rua 3D da home e das páginas internas. Atualizado em 03/12/2026. Reúne o plano da Rua Acesa 2, o guia de edição e o guia de assets.

- **Seções 1 a 5:** história, interações, onde mexer, desempenho, o que falta.
- **Seções 6 a 13:** preparar assets no Blender.

> **Toda loja merece estar acesa.** A rua é o universo; o pequeno comerciante é o protagonista; a NexuSync é a tecnologia que acende.

---

## 1. A história

Uma quadra com sete fachadas, da esquerda para a direita. Donos e falas são fictícios (`src/data/ruaShops.ts`).

| Loja | Dono | Dor | Solução |
| --- | --- | --- | --- |
| Empório da Célia | Dona Célia | Manda foto de tudo pelo WhatsApp | Catálogo |
| Salão da Rê | Rê | Agenda no caderno | Agenda |
| Lancheria do Tonho | Seu Tonho | Responde a mesma pergunta a noite toda | Cardápio |
| Ferragem do Marcos | Marcos | Cliente quer medida e preço antes | Catálogo |
| Lu Modas | Lu | A loja fecha às 19h, o Instagram não | Loja virtual |
| Seu negócio | Você | Ninguém me encontra | Diagnóstico |
| Café da Praça | O concorrente | Já está aceso | Cardápio |

| Capítulo | Câmera e cena |
| --- | --- |
| 0 abertura | a rua ao entardecer; concorrente aceso, sua loja fechada |
| 1 dor | sua porta baixada ao lado do concorrente |
| 2 soluções | a solução escolhida acende as lojas daquele tipo |
| 3 Acenda a Rua | a quadra de frente; a loja escolhida chega perto |
| 4 método | órbita em volta da sua loja, que acende |
| 5 gestão | a câmera entra na loja; painel sobre o interior |
| 6 crescimento | plano aberto, outdoor e telão ligados |
| 7 projetos | as lojas do bairro de perto |
| 8 final | sua fachada apagada, que acende |

**Cores:** âmbar `#FFB547` = aceso, ação, comprou. Azul-sinal `#5B97FF` = busca. Postes em branco frio. Sem lima e sem roxo.

## 2. Interações

- **Acenda a Rua:** acender as seis fachadas abre a sétima, a do visitante. Funciona por botões e teclado. Opcional.
- **Seu nome no letreiro:** digitado no final, vai para o letreiro 3D e segue ao `/contato` por `sessionStorage`. Não entra em evento nem na URL.
- **Pins no lugar de pessoas** (`pins.ts`): cinza passa, azul procura, âmbar comprou ou é dono, branco é a equipe. Passam reto pela loja fechada e entram na acesa.
- **Pino da busca:** em 2D, de frente para a câmera, sobre a loja encontrada.
- **Dia e noite** pela rolagem, **pedidos** em partículas âmbar, **interior** da loja na gestão.
- **Som** opcional e suave, mudo por padrão.
- **Páginas internas:** fachada do segmento nas soluções (`shopfront.ts`); palco com roteiro nas demais (`palco.ts`, `roteiros.ts`).

**Regra de ouro:** nenhuma animação bloqueia texto, botão ou contato. Quem tem pressa lê como página comum.

## 3. Onde mexer

| Quero mudar | Arquivo em `src/components/rua/` |
| --- | --- |
| Textos e seções da home | `RuaHome.tsx` |
| Donos, dores, frases e links das lojas | `src/data/ruaShops.ts` |
| Câmera e estado de cada capítulo | `world/cameraKeys.ts` |
| Ordem, placas e ícones das lojas | `world/street-layout.ts` |
| Calçada, postes, carros, prédios, outdoors | `world/ambiente.ts` |
| Céu, partículas de pedido, interior | `world/efeitos.ts` |
| Pins e seus caminhos | `world/pins.ts` |
| Ícones | `world/icones.ts` |
| Topo das páginas de solução | `world/shopfront.ts` |
| Palco das internas | `world/roteiros.ts` (cenas) e `world/palco.ts` (motor) |
| A cena da home | `world/street.ts` |
| Acenda a Rua, convite final, gestão | `AcendaRua.tsx`, `FinalLight.tsx`, `GestaoShowcase.tsx` |
| Versão sem WebGL | `RuaFallback.tsx` |
| O que entra nos pacotes | `tools/rua-blender/rua-uso.mjs` |

Em `cameraKeys.ts`, cada chave segue a ordem dos `data-key`: `pos` e `tgt` (câmera e alvo), `shift`/`shiftY` (desloca a cena para caber o texto), `city`, `rival`, `you`, `pin`, `scan`, `grow`, `dentro` (o que acende e abre), `noite`, `gente`, `pedidos`, `veilS`/`veilF` (véus), `tagR`/`tagY` (etiquetas). Para ver: `npm run dev`.

## 4. Desempenho

| Item | Computador | Celular | Hoje |
| --- | --- | --- | --- |
| 3D baixado na home | até 2,5 MB | até 1,5 MB | base 656 KB + home 527 KB |
| Triângulos na tela | até 150 mil | até 60 mil | 28 a 41 mil |
| Desenhos por quadro | até 120 | até 70 | 53 a 83 no celular (passa em abertura, Acenda a Rua e crescimento) |

O 3D carrega depois da página, pausa fora da tela, respeita menos movimento e tem ilustração quando não há WebGL.

## 5. O que falta

- [ ] Medir antes e depois no ar; testar em celular real.
- [ ] Reduzir os desenhos por quadro nos três capítulos acima do limite.
- [ ] Fachadas próprias: `fach_voce_`, `fach_pizzaria_`, `fach_papelaria_`.
- [ ] Fliperama próprio e telão, quando houver asset.

Sem personagens por enquanto: os pins ficam.

---

# Preparar assets no Blender

O código lê os **prefixos** (o que é a peça), os **sufixos de papel** (a parte que acende, gira ou sobe) e os **pontos** (posições que você arrasta).

- Montar: `node tools/rua-blender/montar_rua2.mjs` (só conferir: `--conferir`).
- Quem lê: `world/nomes.ts` (regras), `street-kit.ts` (carrega e monta as fachadas).
- A pasta `BKUP` não é lida.

---

## 6. Pacotes e pastas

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

## 7. Regras de exportação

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
- Animação: desligada.

**Teto de peso por peça** (o script avisa quando passa):

| Peça | Até |
| --- | --- |
| Fachada com andares | 4.000 triângulos |
| Interior | 3.000 |
| Objeto de calçada, rua, letreiro | 800 |
| Crescimento | 1.000 |
| Fundo | 4.000 |
| Carro | 6.000 |

---

## 8. Nomes

**Formato:** `categoria_grupo_nome_número`, em português, minúsculo, sem acento, sem espaço, sem ponto.

| Prefixo | O que é | Exemplo |
| --- | --- | --- |
| `fach_` | fachada inteira | `fach_lancheria_01` |
| `int_` | interior | `int_lancheria_01` |
| `let_` | letreiro solto (telhado, parede) | `let_hamburguer_01`, `let_barbearia_01` |
| `calc_` | calçada | `calc_poste_01`, `calc_banco_01` |
| `rua_` | rua | `rua_semaforo_01`, `rua_ponto_onibus_01` |
| `veic_` | veículo | `veic_moto_entrega_01`, `veic_carro_02` |
| `cres_` | crescimento | `cres_outdoor_01`, `cres_telao_01` |
| `fundo_` | prédio de fundo | `fundo_predio_01` |

`pers_` e `anim_` continuam reconhecidos pelo código, mas sem uso: as pessoas da rua são pins.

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

**Hoje sem fachada própria:** `fach_voce_` (usa o mercadinho, com a porta de enrolar do modelo), `fach_pizzaria_` (usa o salão, na página de cardápio) e `fach_papelaria_` (não aparece). Basta exportar com esses nomes para entrarem.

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

## 9. Pontos: posições que você arrasta no Blender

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

## 10. A `cena`: montar a rua arrastando

Um Empty chamado **`cena`** no pacote (`home` ou de página). Tudo que for filho dele entra no site **exatamente onde está** no Blender: postes, árvores, bancos, carros parados, prédios de fundo, outdoor.

- Use cópias ligadas (Alt+D) das peças da biblioteca: o peso não aumenta.
- **Lojas não entram na `cena`:** elas são colocadas pelo código (ou pelos `ponto_lote_`), porque acendem, abrem e levam às soluções.
- Com `cena`, o código para de pôr os objetos que hoje estão fixos no código (postes, árvores, vasos, prédios de fundo, outdoor e telão).
- Postes: um filho `__luz` na lâmpada ganha brilho branco frio e uma poça de luz no chão.
- Crescimento: `cres_outdoor_01__letreiro` recebe "NÃO BASTA ESTAR ONLINE"; `cres_telao_01__tela` passa a animação. Os dois acendem no capítulo do crescimento.

---

## 11. Carros

Rodas (`__roda`) e faróis (`__luz`) como filhos. Há carros parados e passando na pista de cá (no celular e para quem pede menos movimento, só parados). O interior da loja do visitante é montado no código (`efeitos.ts`) com `int_mercado_prateleira_01`, `int_loja_balcao_02` e `int_ferragem_caixa_01`.

---

## 12. Tipos de asset que ajudam a contar as histórias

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

## 13. Conferência antes de exportar

- [ ] Peças da biblioteca com prefixo certo, minúsculo, sem acento e sem `.001` (dentro da `cena`, o `.001` das cópias não atrapalha).
- [ ] Um arquivo por peça, sem sobra de outra peça; frente para −Y; carro em metros.
- [ ] Partes com `__papel` são filhas da peça.
- [ ] Interior com a mesma origem da fachada.
- [ ] Texturas em WebP; nenhum material com textura faltando.
- [ ] Rodar `node tools/rua-blender/montar_rua2.mjs --conferir` e ler os avisos.
