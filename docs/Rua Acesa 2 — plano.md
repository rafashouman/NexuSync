# Rua Acesa 2: plano

Status: **fases 1 a 7 feitas em 03/12/2026**, só com os assets atuais. Mudanças em relação a este plano: os **personagens low-poly viraram pins** (fase 4, sem animação de personagem); o nome do letreiro segue para o `/contato` por `sessionStorage`, não pela URL; "Acenda a Rua" ganhou capítulo próprio (`#rua`, entre soluções e método); a pizzaria saiu e entrou o Café da Praça; fliperama e telão próprios ficam para quando houver asset. Falta a fase 8 (medição), que depende do site no ar. Detalhes no plano de desenvolvimento. Objetivo: tirar o máximo do que já existe na home e transformar a rua numa história menor, mais bonita, mais organizada e mais interativa, com os assets low-poly do seu acervo.

> **Toda loja merece estar acesa.** A Rua Acesa continua sendo o universo. O pequeno comerciante passa a ser o protagonista. A NexuSync é a tecnologia que faz essa rua ganhar vida.

---

## 1. Onde estamos

**O que funciona e fica:**
- A história em capítulos com câmera por seção (`cameraKeys.ts`), a órbita do método, o feixe e a etiqueta "Aberto · seu negócio", o convite final em que a fachada acende.
- Gestão como painel translúcido com a vitrine acesa atrás; páginas de solução com histórias no celular.
- Identidade: azul-noite, âmbar = aceso/ação, azul-sinal = busca. Archivo, Inter, JetBrains Mono.

**O que limita:**
- **Cidade grande e genérica.** A cena desenha até 96 prédios na avenida e até 320 blocos na grade de trás (`scene.ts`, 1.051 linhas). De perto, são caixas com janelas; de longe, um mapa. Não parece comércio.
- **Dois personagens só:** "seu negócio" e "o concorrente". Os segmentos que a NexuSync atende (loja, lancheria, ferragem, moda) não aparecem na rua.
- **Pouca interação:** passar o mouse sobre um prédio só o acende. Nada abre, nada leva a uma solução.
- **Kit atual pequeno** (`rua-kit.glb`, 260 KB) e misturado com caixas desenhadas em código.

---

## 2. A ideia: uma rua, sete fachadas

Trocar a cidade por **uma quadra só**, curta e cuidada, que dá para ver inteira. Cada fachada é um tipo de comércio que a NexuSync atende, com dono, problema e solução.

```
                         ┌──────────── fundo: silhueta da cidade (1 malha, sem detalhe) ────────────┐
   ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────────────┐
   │  LOJA   │ │LANCHERIA│ │ FERRAGEM│ │PIZZARIA │ │  MODA   │ │  SALÃO  │ │  A PRÓXIMA FACHADA  │
   │ catálogo│ │ cardápio│ │ catálogo│ │ cardápio│ │  loja   │ │  agenda │ │  (a do visitante)   │
   └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────────────────┘
   ════ calçada · postes · toldos · mesinhas · bicicletário · moto de entrega · pedestres ════════════
   ──────────────────────────────── rua (a câmera anda por aqui) ──────────────────────────────────
   ════ calçada em frente: outdoor (tráfego) · telão (motion) · fliperama (gamificação) · banca ══════
```

- **Sete lotes** em vez de centenas. Cada fachada tem letreiro, vitrine, toldo, luz própria e um "interior" simples visível pelo vidro.
- **Os complementos viram elementos da rua:** outdoor = tráfego pago, letreiro novo = design, telão = motion, fliperama = gamificação. Assim os serviços de crescimento aparecem sem virar seis seções.
- **Fundo:** silhueta da cidade em uma única malha escura, só para dar profundidade.
- **Escala do mapa:** cerca de 60 × 30 unidades, contra os ~200 × 230 de hoje.

### Personagens e segmentos

Nomes e lojas fictícios (nunca usar cliente real sem autorização). Cada um carrega uma dor que já está na copy:

| Fachada | Dono (fictício) | Dor | Solução | Headline do banco |
| --- | --- | --- | --- | --- |
| Loja de bairro | Dona Célia | "Manda foto de tudo pelo WhatsApp" | Catálogo | Pare de mandar fotos. Envie sua vitrine. |
| Lancheria | Seu Tonho | "Responde 'tem X-salada?' a noite toda" | Cardápio | Menos perguntas. Mais pedidos. |
| Ferragem | Marcos | "Cliente quer medida e preço antes de vir" | Catálogo (Total Lar como caso) | Da pergunta ao orçamento. |
| Pizzaria | Bia | "Sábado à noite o telefone não para" | Cardápio + cozinha | Da fome ao pedido. |
| Moda | Lu | "A loja fecha às 19h, o Instagram não" | Loja virtual | Sua loja não precisa fechar quando você fecha. |
| Salão | Rê | "Agenda no caderno e recado perdido" | Agenda | O controle do seu negócio, em suas mãos. |
| A próxima fachada | **o visitante** | "Ninguém me encontra" | Diagnóstico | Toda loja merece estar acesa. |

**Pedestres:** pins com ícone (decisão de 03/12/2026, no lugar dos bonecos low-poly). Um deles é **o cliente**, com o celular aceso, que procura e escolhe; ele guia a história de uma fachada a outra.

---

## 3. Capítulos: narrativa, câmera e interação

A sequência da home continua a mesma (aprovada), agora com a rua nova por trás.

| # | Narrativa | Câmera | Interação | Texto |
| --- | --- | --- | --- | --- |
| 1 | **O comércio existe.** | Rua inteira de lado, ao anoitecer, fachadas apagadas. | Passar o mouse ou tocar numa fachada acende o letreiro e mostra um cartão: dono, dor, solução, "Ver como funciona". | Hero atual (posicionamento + promessa). |
| 2 | **O cliente precisa encontrá-lo.** | Atrás do ombro do cliente, celular aceso. | O cliente "busca": um feixe azul-sinal varre a rua e só acha quem tem vitrine. | "Seu negócio está aberto. Mas sua vitrine está apagada?" |
| 3 | **A vitrine digital acende.** | Travelling pela calçada. | **Escolha seu tipo de negócio:** clicar numa fachada acende a vitrine e troca o recibo das soluções (catálogo, cardápio, loja). | "Negócios diferentes. A mesma tecnologia." |
| 4 | **Os pedidos começam a chegar.** | Órbita do método sobre a lancheria. | Pedidos saem do celular do cliente e entram na loja (partículas âmbar); contador de etapas. | Método (4 etapas). |
| 5 | **O empreendedor organiza a operação.** | **A câmera entra pela vitrine** e para atrás do balcão (interior low-poly). | O painel de gestão atual (abas e mini-cenas), agora sobre o interior. | "O controle do seu negócio, em suas mãos." |
| 6 | **O negócio cresce.** | Plano aberto, mais gente na calçada. | Outdoor, telão e fliperama acendem um a um ao rolar; cada um abre o recurso de crescimento. | "Não basta estar online. Precisam encontrar você." |
| 7 | **Negócios reais.** | Fachadas da Total Lar, Kobra e Lanches da Restinga em destaque. | Clicar abre a demonstração. | "Da nossa rua para a sua." |
| 8 | **A próxima fachada pode ser a sua.** | Diante da fachada apagada do visitante. | **O visitante digita o nome do negócio**, que aparece no letreiro 3D; a fachada acende; o botão leva ao diagnóstico com o nome já preenchido. | "Vamos acender seu negócio?" + manifesto curto. |

**Regra de ouro (mantida):** nenhuma animação bloqueia o texto, os botões ou o contato. Quem tem pressa lê a página como uma página comum; quem gosta de explorar mexe na rua.

---

## 4. Interações novas (o que maximiza)

1. **Fachadas clicáveis.** Cada fachada abre um cartão com o personagem e leva à página da solução. Teclado: Tab percorre as fachadas (elementos HTML sobre a cena, sincronizados com a posição 3D, como as etiquetas de hoje).
2. **"Acenda a Rua"** (a experiência institucional do plano de gamificação): no capítulo 1, acender as seis fachadas desbloqueia a sétima, a sua. Contador discreto "3 de 6 acesas". Opcional, nunca obrigatório.
3. **Seu nome no letreiro.** No final, campo "Como se chama seu negócio?"; o nome vai para o letreiro 3D (textura gerada em canvas) e para o `/contato` (preenchido por `sessionStorage`). É o gancho de conversão mais forte da rua.
4. **Câmera que entra na loja** (capítulo 5): o vidro some, o interior aparece, o painel de gestão vem por cima.
5. **Dia e noite pela rolagem:** começa ao anoitecer (lojas apagadas) e termina à noite (rua acesa). Reforça "acender" sem texto.
6. **Som opcional**, suave (linha do `sfx_suave.py`): clique de interruptor ao acender, burburinho leve na rua cheia. Mudo por padrão.
7. **Mesma rua nas páginas internas:** cada página de solução abre com um close da fachada daquele segmento (reaproveita a cena, troca só a câmera), antes da história no celular.

---

## 5. Assets: do acervo para a rua

### 5.1 Curadoria (preciso de você)

Do seu acervo, separar **um estilo só**. Misturar pacotes de autores diferentes é o que deixa cena low-poly "feia". Critérios:

| Critério | Regra |
| --- | --- |
| Estilo | Mesma família (mesmo autor/coleção sempre que possível), proporções parecidas, bordas e chanfros no mesmo nível. |
| Cor | Paleta plana ou atlas pequeno; dá para recolorir para azul-noite e âmbar. Nada de lima nem de roxo. |
| Peso | Fachada até ~3 mil triângulos; adereço até ~500; personagem até ~1,5 mil. |
| Licença | CC0 ou uso comercial sem crédito, de preferência. CC-BY só com página de créditos. Licença que proíbe redistribuir precisa permitir uso em site. |
| Formato | GLB/glTF ou FBX que converta limpo. |

**Lista de compras da rua:**
- 7 fachadas modulares (base, vitrine, porta, toldo, letreiro vazio), cada uma com 2 variações.
- 2 interiores simples (balcão de lancheria e balcão de loja) para o capítulo 5.
- Calçada: postes, bancos, lixeiras, mesinhas, vasos, bicicletário, toldos, placas.
- Rua: faixa, bueiros, 2 ou 3 veículos (moto de entrega, carro, bicicleta).
- Frente: outdoor, telão, fliperama, banca de jornal.
- 4 personagens com caminhada (ou rig simples para animação por código).
- Silhueta de cidade para o fundo.

O inventário já começou em `docs/Gamificação e Arcade — plano e inventário de assets.md` (seção 5); o KayKit City Builder Bits (CC0) é um bom candidato de base.

### 5.2 Pipeline

1. **Blender:** montar a quadra inteira numa cena (o MCP do Blender pode ajudar a inspecionar e exportar), nomear peças por papel (`fachada_lancheria`, `letreiro_lancheria`, `vitrine_lancheria`…), aplicar a paleta.
2. **Exportar** GLB com as peças que acendem separadas (letreiro, vitrine, luz da calçada), para a cena controlar por nome.
3. **Otimizar** com `gltf-transform`: dedupe, weld, instancing de adereços repetidos, meshopt, texturas em atlas WebP/KTX2.
4. **Configuração declarativa:** um arquivo `rua/world/street.ts` com lotes, fachadas, personagens, interações e câmera por capítulo. A cena lê a configuração; trocar uma loja vira mudar dado, não código.

### 5.3 Orçamento de desempenho

| Item | Desktop | Celular |
| --- | --- | --- |
| 3D baixado na home (GLB + texturas) | até 2,5 MB | até 1,5 MB (LOD menor) |
| Triângulos em tela | até 150 mil | até 60 mil |
| Draw calls | até 120 | até 70 |
| JS da cena (sem three) | não crescer mais que 20% | igual |
| Quadros | 60 fps em movimento, 30 parado | 30 fps |

Continua valendo: 3D fora do caminho crítico (carregado depois, com `dynamic`), pausa fora da tela, `prefers-reduced-motion` com câmera em cortes, e **ilustração de fallback** sem WebGL (no estilo do diagrama das três fachadas). Medir LCP, INP e peso da página antes e depois.

---

## 6. Copy e serviços na rua

**Três camadas, cada uma no seu lugar:**
- **Posicionamento** ("Tecnologia para quem vive do comércio."): eyebrow do hero, rodapé, metadados e `Organization`.
- **Promessa** ("Seu negócio online. Do seu jeito."): `/solucoes` e o recibo das soluções.
- **Conceito** ("Toda loja merece estar acesa."): o convite final, o letreiro da sétima fachada e as campanhas.

**Banco de headlines, onde cada um vive:**

| Headline | Onde |
| --- | --- |
| Toda loja merece estar acesa. | Final da home; letreiro da fachada do visitante |
| Pare de mandar fotos. Envie sua vitrine. | Cartão da loja e da ferragem; hero do catálogo |
| Menos perguntas. Mais pedidos. | Cartão da lancheria; hero do cardápio |
| Sua loja não precisa fechar quando você fecha. | Cartão da moda; hero da loja virtual |
| O controle do seu negócio, em suas mãos. | Capítulo 5 (dentro da loja) |
| Não basta estar online. Precisam encontrar você. | Outdoor do capítulo 6 |
| Seus produtos merecem uma boa primeira impressão. | Letreiro novo (design) no capítulo 6 |
| Dê ao cliente mais um motivo para voltar. | Fliperama (gamificação) |
| Sua marca. Seu domínio. Seus clientes. | Recibo das soluções; final |
| Da primeira visita ao próximo pedido. | Método (capítulo 4) |

**Manifesto:** não vira seção inteira. Entra como três linhas curtas no final ("Por trás de cada balcão existe uma história…"), uma por vez, enquanto a fachada acende, e serve de roteiro para um vídeo institucional.

**CTAs (2 a 5 palavras), sempre os mesmos:**
- Principal: **Quero meu negócio online**.
- Por segmento: **Quero meu catálogo online**, **Quero meu cardápio online**, **Quero minha loja virtual**.
- Secundário: **Ver como funciona**, **Experimentar a demonstração**, **Falar no WhatsApp**.

---

## 7. Fluxo de contratação

```
Anúncio / Google / indicação
        │
        ▼
Home: a rua ──► fachada do seu segmento ──► página da solução (história no celular)
        │                                            │
        │                                            ▼
        │                                    demonstração (testar)
        ▼                                            │
Final: seu nome no letreiro ◄────────────────────────┘
        │
        ▼
/contato: diagnóstico já preenchido (segmento + nome do negócio + interesse)
        │
        ├──► envio pelo formulário (e-mail + painel de orçamentos)
        └──► ou WhatsApp com a mensagem pronta
```

- Toda fachada, cartão e botão leva `interest` e `source`; o nome digitado no final vai junto.
- **Eventos de funil:** `rua_fachada_aberta` (qual segmento), `rua_acesa_completa`, `rua_nome_digitado`, `solucao_historia_vista` (até qual momento), `demo_aberta`, `diagnostico_iniciado`, `orcamento_enviado`. Sem dado pessoal nos eventos.
- Painel de orçamentos mostra de qual fachada e de qual página veio cada pedido.

---

## 8. Fases

| Fase | Entrega | Pronto quando |
| --- | --- | --- |
| **0. Curadoria** | Você escolhe o pacote-base no acervo; eu monto a tabela de licenças e a prancha de estilo (prints das peças lado a lado com a paleta). | Pacote e paleta aprovados. |
| **1. Quadra em Blender** | Sete fachadas, calçadas e fundo montados e exportados; GLB otimizado dentro do orçamento. | Prints aprovados; GLB dentro do orçamento da seção 5.3. |
| **2. Cena nova** | `street.ts` declarativo; a cena lê a quadra; câmera dos 8 capítulos recalibrada; a cidade procedural sai. | Home com a rua nova, sem regressão de LCP e com os testes atuais passando. |
| **3. Fachadas vivas** | Cartões por segmento, teclado, "Acenda a Rua", dia e noite pela rolagem. | Navegável por toque, mouse e teclado; leitor de tela anuncia os cartões. |
| **4. Personagens** | Pedestres e o cliente com celular guiando os capítulos 1 a 3. | Fluido no celular, a 30 fps. |
| **5. Dentro da loja** | Câmera entra pela vitrine; interior com o painel de gestão. | Transição sem corte brusco; texto legível o tempo todo. |
| **6. Seu nome no letreiro** | Campo no final, letreiro 3D, diagnóstico preenchido, eventos de funil. | Nome chega ao `/contato`; eventos aparecem no analytics. |
| **7. Rua nas páginas internas** | Close da fachada do segmento no topo de cada solução. | Mesma cena reaproveitada, sem baixar o 3D duas vezes. |
| **8. Medição** | Comparar antes e depois: peso, LCP, cliques em fachada, chegadas ao diagnóstico. | Relatório curto com o que ficou e o que sai. |

As fases 0 e 1 dependem de você e do Blender; da fase 2 em diante é código.

---

## 9. Decisões que preciso de você

1. ~~**Pacote-base**~~: SyntyCity (`tools/rua-blender/assets/SyntyCity`), definido em 30/11/2026. Curadoria, medidas, defeitos, faltas e licença em `docs/Rua Acesa 2 — Fase 0 (curadoria SyntyCity).md`.
2. **Sete segmentos:** a lista da seção 2 está boa? Troca algum (ex.: pet shop no lugar do salão)?
3. ~~**Personagens**~~: pins no lugar dos bonecos, definido em 03/12/2026.
4. ~~**Seu nome no letreiro**~~ (feito, editável): posso usar o nome digitado no formulário de contato (preenchido, editável)?
5. **Cidade de fundo:** só silhueta ou algumas quadras low-poly sem detalhe?
6. ~~**Som**~~: entrou, mudo por padrão.

## 10. Riscos

- **Mistura de estilos** deixa a rua feia de novo: por isso a curadoria vem antes de qualquer código.
- **Peso:** assets bonitos tendem a pesar; o orçamento da seção 5.3 vale como trava (o build pode checar o tamanho do GLB).
- **Interação demais:** a rua não pode virar um jogo que esconde a oferta. Todo capítulo tem texto e botão legíveis sem tocar no 3D.
- **Licenças CC-BY:** exigem página de créditos; se possível, preferir CC0.
