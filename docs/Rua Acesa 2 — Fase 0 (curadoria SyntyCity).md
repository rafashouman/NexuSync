# Rua Acesa 2 · Fase 0: curadoria do pacote SyntyCity

Data: 30/11/2026. Pasta analisada: `tools/rua-blender/assets/SyntyCity` (79 GLB, 4,7 MB). Complementa `docs/Rua Acesa 2 — plano.md`.

## 1. Resumo

- **Serve como pacote-base.** É uma família só (Synty, linha POLYGON City pelo padrão `SM_Bld_*` / `SM_Prop_*`), com o mesmo traço, os mesmos chanfros e as mesmas proporções. Na prancha, a rua de sete fachadas já se lê como comércio de bairro; à noite, com luz âmbar nas vitrines, fica com a cara da Rua Acesa.
- **É leve.** Lojas de 264 a 667 triângulos; o pacote inteiro soma ~94 mil. A rua de sete fachadas com calçada fica bem abaixo do orçamento do plano (150 mil triângulos no desktop).
- **O pipeline já existe:** `montar_kit.py` (importa, une peças, recolore para a paleta noturna, um material só, paleta de 64 px) e `exportar_rua.py` (GLB → WebP → meshopt). O kit atual da home (`public/rua/models/rua-kit.glb`) saiu desta pasta.
- **Faltam peças** para o plano completo (seção 4) e **há arquivos com defeito** (seção 3).
- **Atenção à licença e ao repositório público** (seção 5) antes de qualquer commit.

## 2. Medidas e uso proposto

Os modelos vêm do FBX em centímetros (nó com escala 0,01) e com Z para cima (rotação de 90° em X). O `montar_kit.py` já corrige isso; na prancha corrigi na hora de carregar. Medidas abaixo em metros: largura × altura × profundidade.

### Fachadas (as sete lojas)

| Modelo | Triângulos | Medida | Aparência | Uso proposto |
| --- | --- | --- | --- | --- |
| `SM_Bld_Shop_01` | 454 | 5,0 × 3,1 × 5,5 | Vitrine com prateleiras | **Loja de bairro** (catálogo) |
| `SM_Bld_Shop_02` | 662 | 5,0 × 3,3 × 5,4 | Vitrine grande, balcão | **Lancheria** (cardápio) + `LargeSign_Burger_01` no telhado |
| `SM_Bld_Shop_04` | 468 | 5,1 × 3,2 × 5,9 | Vitrine dupla, estantes | **Ferragem** (catálogo) + letreiro próprio |
| `SM_Bld_Shop_05` | 264 | 5,2 × 3,0 × 5,9 | Porta de enrolar fechada | **Pizzaria** + `LargeSign_Pizza_01` (ou a fachada do visitante) |
| `SM_Bld_Shop_06` | 264 | 5,2 × 3,0 × 5,9 | Porta de enrolar (igual à 05) | **Moda** (loja virtual), com recolor e letreiro próprio |
| `SM_Bld_Shop_Corner_01` | 667 | 5,4 × 3,0 × 5,4 | Esquina, toldo vermelho | **Salão** (agenda) + `Sign_Barber_01` |
| `SM_Bld_Shop_03` | 665 | 10,1 × 3,1 × 5,5 | Loja larga | **A próxima fachada** (a do visitante): larga, no fim da rua, com destaque |
| `SM_Bld_Shop_Corner_02` | 526 | 5,3 × 3,0 × 5,3 | Esquina envidraçada | Reserva (fecha a quadra do outro lado) |

**A porta de enrolar** (Shop_05/06) é o melhor achado: a fachada "apagada" com a porta fechada, e o "acender" com a porta subindo e a vitrine acendendo. Para isso, a porta precisa virar uma peça separada no Blender (hoje faz parte da malha).

### Letreiros

| Modelo | Uso |
| --- | --- |
| `LargeSign_Burger_01`, `LargeSign_Hotdog_01` | Lancheria |
| `LargeSign_Pizza_01`, `Sign_Pizza_01`, `Sign_DeliPizza_01` | Pizzaria |
| `Sign_Barber_01` | Salão |
| `Sign_Cafe_01` | Lancheria (alternativa discreta) |
| `LargeSign_Donut/Icecream/Soda/Milkshake/Popcorn/Noodles/Taco_01` | Crescimento: mais comércio acendendo ao fundo no capítulo 6 |
| `Sign_Hotel_01`, `Sign_Hospital_01` | Não usar (fora do tema) |

Loja, ferragem, moda e a fachada do visitante não têm letreiro no pacote: **letreiro em código** (placa simples + texto em textura de canvas). É também o que permite "seu nome no letreiro".

### Calçada, rua e frente

| Modelo | Triângulos | Uso |
| --- | --- | --- |
| `LightPole_Base_01` + `Light_Attachment_01` | 660 + 88 | Postes (luz âmbar no fim de cada um) |
| `Env_Tree_01/02/03` | 316 a 686 | Árvores da calçada |
| `Prop_Planter_01/02`, `Hydrant_01`, `Mailbox_01`, `ATM_01`, `Cone_01`, `CarboardBox_02` | 52 a 479 | Detalhes da calçada |
| `Prop_HotdogStand_01` | 1.362 | Carrinho na calçada em frente (vida na rua) |
| `Prop_Skip_01/02`, `Env_Fence_01` | 716 a 1.352 | Fundo / obra (opcional) |
| `Env_SubwayEntrance_01/02` | ~700 | Não usar (não combina com bairro brasileiro) |
| `Bld_OfficeOld_*`, `Bld_OfficeSquare_03` | 3,9 a 17,9 mil | **Só como silhueta de fundo**, e com redução. São os mais pesados do pacote. |
| `Bld_Apartment*`, `SM_Bld_Station_02/03` | 0,9 a 2 mil | Fundo próximo (prédios baixos atrás das lojas) |

### Interior (capítulo 5, "dentro da loja")

`ShopInterior_Cafe_01` (balcão), `Shelf_01/02/03`, `Desk_01/02`, `Display_01`, `Chair_01`: dá para montar um interior de lancheria e um de loja com menos de 3 mil triângulos.

## 3. Arquivos com defeito

| Arquivo | Problema | O que fazer |
| --- | --- | --- |
| `SM_Prop_Billboard_Sign_01` e `_BURGER` | Textura sem imagem válida: o carregador do three.js para com erro | Reexportar com a textura, ou fazer o outdoor em código (placa + imagem nossa: é melhor, porque o outdoor vai mostrar mensagens da NexuSync) |
| `SM_Prop_Billboard_Sign_CAR`, `_DONNUTS`, `_Travel` | Mesma família; não testados um a um | Mesmo caminho dos acima |
| `SM_Prop_Billboard_Sign_CASSINO1`, `_PIZZA` | Arquivo sem malha (vazio) | Reexportar ou descartar |
| `SM_Env_Sidewalk_01`, `SM_Env_GrassPath_Corner_01` | Arquivo sem malha (vazio) | Calçada e grama em código (planos com a paleta), como hoje |
| `Bld_OfficeSquare_03glb` | Nome com erro de digitação (`03glb.glb`) | Renomear na próxima exportação |

## 4. O que falta para o plano completo

| Necessidade (plano) | No pacote? | Sugestão |
| --- | --- | --- |
| Personagens (cliente com celular, pedestres) | **Não** | Synty tem packs de personagens no mesmo estilo (ex.: linha "City Characters"); ver se você já tem algum. Plano B: bonecos estilo maquete feitos em código. |
| Veículos (moto de entrega, carro, bicicleta) | **Não** | Pack de veículos Synty, ou o `72-low_poly_cars_set` de `D:\projetos\@NexuSync\City` (licença a confirmar; estilo diferente) |
| Bancos, mesinhas, toldos, bicicletário | **Não** (há só cadeira de interior) | Packs Synty de props, ou KayKit (CC0) recolorido. Toldos simples dá para fazer em código. |
| Telão (motion) e fliperama (gamificação) | **Não** | Em código: caixa + tela emissiva com vídeo/canvas. Combina com o estilo plano. |
| Outdoor (tráfego) | Com defeito | Em código (seção 3) |
| Silhueta da cidade de fundo | Sim (prédios de escritório) | Reduzir para ~1/4 dos triângulos e juntar numa malha só |

## 5. Licença e repositório: atenção

**Licença Synty.** As licenças da Synty permitem uso comercial em jogos e aplicativos, mas proíbem redistribuir ou disponibilizar os arquivos dos assets fora da equipe licenciada. Não encontrei menção explícita a sites com three.js/WebGL. A leitura usual para builds web é: modelo **otimizado e embutido** no produto pode; arquivo original para baixar, não. O site já serve hoje um GLB derivado desta pasta (`rua-kit.glb`, peças unidas, recoloridas e comprimidas), o que segue essa leitura, mas **vale confirmar por escrito com a Synty** (support@syntystudios.com), dizendo que é uma cena three.js num site institucional, com modelos otimizados, recoloridos e combinados num único arquivo.

**Repositório público.** `github.com/rafashouman/NexuSync` é público. A pasta `tools/rua-blender/assets/SyntyCity/` **ainda não está no Git** (aparece como não rastreada), mas também **não está no `.gitignore`**: um `git add .` publicaria os 79 modelos originais, o que a licença não permite. **Resolvido em 30/11/2026:** `assets/SyntyCity/` entrou no `tools/rua-blender/.gitignore`. Os outros GLB já versionados em `tools/rua-blender/assets/` (`city_building-*.glb`, `bench.glb`, árvores) têm origem a confirmar.

## 6. Prancha de estilo

Página de teste (three.js r182, os próprios GLB, sem mudar nada no site), em pasta temporária: `?view=catalog` mostra o pacote por categoria; `?view=street` monta a rua de sete fachadas na ordem da tabela acima, com `&night=1` para a noite e `&cam=side|low|top` para o ângulo. Conclusões dos prints:

- De dia, as cores originais (verde, marrom, vermelho) brigam com a paleta da marca: **o recolor do `montar_kit.py` é obrigatório**.
- À noite, com uma luz âmbar por vitrine, a rua já conta a história sem texto.
- Os letreiros de comida no telhado são grandes e caricatos: ótimos para lancheria e pizzaria, mas precisam descer ~0,5 m para "sentar" no telhado.
- As duas lojas de porta de enrolar lado a lado (05 e 06) se repetem: trocar a cor, o letreiro e o toldo de uma delas.

## 7. Próximos passos (Fase 1)

1. Você confirma o mapeamento das sete fachadas (seção 2) e decide sobre personagens e veículos (seção 4).
2. ~~`.gitignore` da pasta SyntyCity~~ (feito).
3. No Blender: separar a porta de enrolar como peça, recolorir com a paleta, montar a quadra (sete lotes, calçadas, postes, árvores, fundo), separar letreiro, vitrine e porta de cada fachada por nome.
4. Exportar pelo `exportar_rua.py` e medir contra o orçamento.
