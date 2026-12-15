# NexuSync: plano de desenvolvimento

Atualizado em 03/12/2026. Este é o documento principal: o que o site é hoje, as decisões que valem e o que falta. A história detalhada das versões antigas está no Git (`git log -- docs/Nexusync_Plano_de_Desenvolvimento.md`).

Outros documentos: veja o [índice](README.md).

---

## 1. Posicionamento

**A NexuSync é tecnologia para o comércio.** Menos lista de serviços, mais produto: o negócio ganha uma vitrine online que recebe pedidos, um painel para cuidar dela e recursos para crescer.

- **Conceito:** toda loja merece estar acesa. A Rua Acesa é o universo; o pequeno comerciante é o protagonista.
- **Para quem:** Brasil todo, de profissionais liberais a empresas de médio porte. Preferência para quem ainda não tem site nem app, ou precisa vender mais um produto.
- **Carro-chefe:** catálogo, cardápio e loja virtual, além de sites e landing pages.
- **Complementos (aumentam o ticket):** design, motion, tráfego pago, busca no Google, gamificação e apps. Aparecem como recursos de crescimento, não como ofertas soltas.
- **Produtos próprios:** VisionSync (atendimento e relacionamento) e ArcSync (publicações).

| Camada | O que é | Onde |
| --- | --- | --- |
| Soluções | Catálogo, cardápio e loja virtual | `/solucoes` e três páginas próprias |
| Plataforma | Produtos, pedidos, estoque, resultados e módulos | `/plataforma` |
| Crescimento | Design, motion, tráfego, busca, gamificação, landing pages | `/plataforma#crescimento` |
| Entrada | Vitrine 18 (até 18 produtos) | `/vitrine-18` |

As regras de texto e de design estão em [Marca e copy](Marca%20e%20copy.md).

---

## 2. Páginas

**Menu:** Início · Soluções · Plataforma · Apps · Projetos · "Quero meu negócio online".

| Grupo | Rotas |
| --- | --- |
| Principais | `/`, `/solucoes`, `/solucoes/catalogo-online`, `/solucoes/cardapio-online`, `/solucoes/loja-virtual`, `/plataforma`, `/apps`, `/projetos`, `/quem-somos`, `/contato` |
| Ofertas e ferramentas | `/vitrine-18`, `/calculadora-cpa`, `/templates` |
| Produtos | `/visionsync`, `/arcsync`, `/arcade` |
| Apoio | `/privacidade` |
| Painel da agência | `/admin/orcamentos`, `/admin/pilotos` |

**Redirecionadas** (`src/data/commercialRoutes.ts`):

| De | Para |
| --- | --- |
| `/lojas-virtuais` | `/solucoes/loja-virtual` |
| `/criacao-de-sites` | `/solucoes` |
| `/design`, `/marketing`, `/seo-para-negocios-locais` | `/plataforma#crescimento` |
| `/redes-sociais` | `/arcsync` |
| `/sites-para/pizzarias` | `/solucoes/cardapio-online` |
| `/sites-para/pet-shops` | `/solucoes/catalogo-online` |
| `/sites-para/` dentistas, eletricistas, advogados, barbearias | `/solucoes` |

**Demos e templates:** `src/app/(demos)` e `(demos-apps)`, sempre `noindex`. Painéis com login na Total Lar, na lancheria e na Luzinete.

---

## 3. Home (Rua Acesa)

Uma quadra de sete fachadas em 3D. A câmera segue o scroll; cada seção com `data-key` é um capítulo.

| # | Capítulo | Âncora |
| --- | --- | --- |
| 0 | Abertura: "Sua loja tem endereço. Agora, tenha presença." | `#top` |
| 1 | Dor: "Mas sua vitrine está apagada?" | `#dor` |
| 2 | Soluções: negócios diferentes, a mesma tecnologia | `#solucoes` |
| 3 | Acenda a Rua: seis fachadas com dono, dor e solução | `#rua` |
| 4 | Método: a furadeira e o quadro na parede | `#metodo` |
| 5 | Gestão: quem vende também precisa de controle | `#gestao` |
| 6 | Crescimento: acender a vitrine é só o começo | `#crescimento` |
| 7 | Projetos e perguntas | `#projetos` |
| 8 | Final: "Vamos acender seu negócio?" | `#final` |

A rua também aparece no topo das páginas de solução (`shopfront.ts`) e como palco nas internas (`palco.ts`, `roteiros.ts`). Tudo sobre a cena, os assets e como editar: [Rua Acesa: guia](Rua%20Acesa%20—%20guia.md).

---

## 4. Plataforma e módulos

| Módulo | Situação | Código |
| --- | --- | --- |
| Pedidos | Em uso (Total Lar e lancheria) | painéis em `/templates/*/painel` |
| Cozinha | Pronto (lancheria e demo Kobra) | `components/gestao/CozinhaView.tsx` |
| Produtos (catálogo do dono) | Pronto na Total Lar | `lib/ferragem-catalog.ts` |
| Estoque | Pronto | `lib/gestao-stock.ts` |
| Resultados e Insights | Pronto (comparações, pico, parados) | `components/gestao/insights.ts` |
| Agenda | Motor pronto (Luzinete e Chronos) | `components/agenda/engine.ts` |
| Cupons, Fidelidade, Play, Avaliações | Planejados, sem data | [Produtos e apps](Produtos%20e%20apps%20—%20plano.md) |

"Pronto" quer dizer feito no código. Os testes com o banco de produção e em celular real estão na seção 8.

---

## 5. Onde fica cada coisa

| O quê | Onde |
| --- | --- |
| Preços | `src/data/`: `sitePlans.ts` (Go, Presence, Pulse, Vitrine 18), `appPlans.ts`, `designPlans.ts`, `marketingPlans.ts`. Nunca na página |
| Menu e rodapé | `src/data/siteNavigation.ts` |
| Soluções | `src/data/commerceSolutions.ts` |
| Plataforma, crescimento e projetos | `src/data/platform.ts` |
| Lojas da rua | `src/data/ruaShops.ts` |
| Templates e apps do catálogo | `src/data/templateCatalog.ts`, `appCatalog.ts` |
| Links de orçamento e WhatsApp | `QuoteLink`; `waLink()` em `src/lib/site-config.ts` |
| Eventos | `trackAnalyticsEvent()` em `src/lib/analytics.ts` |
| Pixel e API de Conversões | `src/lib/meta.ts`, `src/lib/meta-capi.ts` |
| SEO e dados estruturados | `src/lib/seo.ts` |
| Ficha da Vitrine 18 | `D:\projetos\@NexuSync\Produtos\vitrine-18\ficha.md` |

**Tecnologia:** Next.js 16 (App Router), React 19, Tailwind 4 e CSS Modules, three.js (a rua usa three direto), Lenis no scroll da home, framer-motion, R3F/drei e zustand nas demos, MongoDB e nodemailer.

---

## 6. Medição

Eventos para cadastrar no GA4 (passo manual, no painel do Google):

| Evento | Quando |
| --- | --- |
| `home_search_simulated` | busca simulada na abertura |
| `home_video_play` | vídeo aberto |
| `home_method_complete` | método visto até o fim |
| `rua_fachada_aberta` | loja aberta na rua |
| `rua_acesa_completa` | as seis fachadas acesas |
| `rua_nome_digitado` | visitante escreveu o nome no letreiro (o nome não é enviado) |
| `rua_som_ligado` | som ligado |
| `solucao_historia_vista` | história da solução vista |
| `demo_aberta` | demonstração aberta |
| `diagnostico_iniciado` | diagnóstico começado no contato |
| `orcamento_enviado` | pedido de orçamento enviado |

Eventos de conversão da Meta só saem das páginas da agência; demos contam apenas `PageView`.

---

## 7. Publicação

- **Push na `main` não publica.** O GitHub Actions não é mais usado (desde 14/12/2026). A publicação na VPS é feita à parte, com `scripts/deploy-nexusync.sh`, que pega o que está na `main` do GitHub: o push vem antes. Lint, tipos, `test-quote-validation` e build não rodam mais sozinhos; rode as conferências abaixo antes de publicar.
- O build roda em `/srv/apps/nexusync-build`, fora da pasta no ar; se falhar, o site atual não é tocado. O serviço é o `nexusync` (systemd).
- Mudou o script de deploy? Instale na VPS com o comando que está no começo dele.
- `Dockerfile` e `docker-compose.yml` continuam no repositório, mas o deploy não usa.
- **Desfazer:** `git revert` do commit, push e nova publicação na VPS, só com a sua autorização.

**Conferências:**

| Mudou | Rode |
| --- | --- |
| Qualquer código | `npm run lint` e `npm run build` |
| Rotas públicas | `node scripts/check-public-routes.cjs` |
| Orçamento | `node scripts/test-quote-validation.cjs` |
| Rua | `node scripts/test-rua-nomes.cjs` e `test-rua-journey.cjs` |
| Gestão, insights, agenda, produtos | `node scripts/test-gestao.cjs`, `test-insights.cjs`, `test-agenda.cjs`, `test-ferragem-produtos.cjs` |

---

## 8. Pendências

### Com você
- [ ] Search Console: verificar o domínio e enviar o `sitemap.xml`.
- [ ] GA4: cadastrar os eventos da seção 6.
- [ ] Meta: configurar `META_CAPI_ACCESS_TOKEN` na VPS e conferir em "Eventos de teste".
- [ ] Total Lar: confirmar se o (61) 3142-0595 está ativo no WhatsApp e pedir o logo maior.
- [ ] Luzinete: dados que faltam, na [ficha do projeto](clientes/Luzinete%20Terapeuta%20—%20TRG.md).
- [ ] URL da página do Facebook, para o `sameAs`.
- [ ] Autorização dos 12 trabalhos do portfólio de design, se a página voltar (hoje redireciona).
- [ ] Vitrine 18: confirmar os preços, que são sugestão de lançamento.
- [ ] Depoimentos: só reais, quando existirem.

### Para decidir
- [ ] `/arcade` continua público e indexado?
- [ ] Decisões de produto, em [Produtos e apps](Produtos%20e%20apps%20—%20plano.md).
- [ ] Vitrine 18 entra no catálogo de produtos da home? (hoje está no menu de Soluções)

### Para testar
- [ ] Celular real: home, soluções, painéis, Vitrine 18.
- [ ] Painéis com o banco de produção e senhas fortes.
- [ ] Rua Acesa: medir antes e depois quando estiver no ar (Lighthouse, tempo e conversão).

### Para desenvolver
- [ ] Envio de foto no catálogo do dono; categorias editáveis; levar o catálogo do dono para a lancheria.
- [ ] Aba Agenda no painel.
- [ ] Vitrine 18: formulário de autoatendimento e modo dono salvando para cliente real.
- [ ] Rua: desenhos por quadro no celular (53 a 83) passam do limite de 70 em abertura, Acenda a Rua e crescimento.
- [ ] Rua: fachadas próprias para "Seu negócio", pizzaria e papelaria, quando houver asset.
- [ ] Páginas por cidade e conteúdos de busca (ideia guardada).

### Candidatos a limpeza (só com o seu ok)
- Páginas hoje redirecionadas e suas cenas: design, marketing, redes, SEO, sites e segmentos.
- `src/components/rua/AttemptCards.tsx` (sem importação encontrada).
- Em `tools/rua-blender`: `criar_mapa.py`, `exportar_rua.py`, `montar_kit.py`, `rua-mapa*.blend`, `rua-kit-bruto.glb`.

---

## 9. Decisões que valem

| Decisão | Desde |
| --- | --- |
| Rua Acesa é a identidade do site; sem lima e sem roxo | 11/2026 |
| Tecnologia para o comércio; serviços avulsos viraram recursos de crescimento | 29/11/2026 |
| Sem página "Desenvolvimento de jogos": gamificação é diferencial da plataforma | 29/11/2026 |
| Módulo só aparece como disponível quando existe de verdade (`platform.ts`) | 29/11/2026 |
| `/templates/seguro-piloto` não volta ao ar (a landing e a ação ficaram no código) | 19/11/2026 |
| Uma quadra de sete fachadas no lugar da cidade | 30/11/2026 |
| Pins no lugar de personagens; só os assets atuais | 03/12/2026 |
| Nome digitado no letreiro fica no navegador e segue ao contato por `sessionStorage` | 03/12/2026 |

## 10. Histórico curto

| Data | O que mudou |
| --- | --- |
| 19 a 20/11/2026 | Primeira home Rua Acesa no ar; fim do lima e do roxo; limpeza de componentes antigos |
| 21 a 28/11/2026 | Rota Litoral, Total Lar, lancheria, Luzinete, calculadora de CPA, Pixel e API de Conversões, Vitrine 18 |
| 29/11/2026 | Reposicionamento; soluções, plataforma e projetos; estoque, resultados, cozinha, catálogo do dono, Insights e agenda |
| 30/11/2026 | Rua Acesa 2: a quadra e os pacotes do Blender |
| 03/12/2026 | Rua refeita com os pacotes novos; Acenda a Rua, pins, noite, interior, som e palcos nas internas; documentos unificados |
| 13/12/2026 | Vortex Atelier (`/templates/streetwear`) vira loja com pedido no WhatsApp: página por peça, sacola salva no navegador, prévia da mensagem; sem cronômetro, escassez, cupom e desconto inventados |
| 14/12/2026 | Catálogo da Estilo Fazendense (`/lojas/estilofazendense`), loja real de móveis em Fazenda Rio Grande: página por móvel com até 5 fotos por cor, módulos e medidas, carrinho e filtro "cabe na minha parede?". Pedido gravado no Mongo (`estilo_pedidos`, código EF-XXXXX, 180 dias) e enviado ao WhatsApp da loja. Painel em `/painel` (login por `ESTILO_ADMIN_USER`/`ESTILO_ADMIN_PASSWORD`, sem senha padrão em produção): pedidos com situação e anotação, cadastro de produtos com envio de fotos (WebP no Mongo, `estilo_fotos`). Preços só os que a loja divulga; sem preço vira "sob consulta". Fora do catálogo de templates e com noindex |
| 14/12/2026 | Estilo Fazendense, vitrine nova: 15 produtos (um por arte, `Conjunto 1` a `15`; as fotos do "Conjunto Novo" entram nos conjuntos de 2,79 m freijó e branco), sem a trena. Abre com destaque rotativo dos 6 primeiros e faixa animada; catálogo com filtro por tipo e por tom de cor (claras, madeira, escuras), ordenação por preço e card grande no primeiro. O "Cabe na minha parede?" foi para o fim: desenha o móvel em escala, na cor dele, e filtra o catálogo. Produto novo no código que o banco ainda não tem aparece no fim da loja e o painel grava na próxima abertura; o que já está no banco não é sobrescrito |
| 14/12/2026 | Estilo Fazendense, fotos limpas: 13 produtos trocaram a arte de anúncio pela foto sem texto de `public/images/estilofazendense/limpas`, convertida para WebP quadrado em `produtos/`. Balcão de mantimentos e armário multiuso seguem com a arte (não há foto limpa deles); as cozinhas brancas 3,19 m usam a mesma foto, como já era nas artes. As limpas 2, 3, 5 e 6 não correspondem a nenhum produto cadastrado. Banco que já tinha os produtos mantém as fotos antigas até trocar no painel |
| 15/12/2026 | Estilo Fazendense, 4 produtos novos (fotos de `Novas 15-12` em WebP quadrado em `produtos/`): conjunto olmo 4 peças 2,79 m (R$ 1.695), conjunto 5 peças 2,79 m freijó (R$ 1.772), cozinha olmo 2 m com cuba e suporte para micro-ondas (R$ 1.350) e balcão de mantimentos 1,20 m × 50 cm olmo (R$ 399). Cor nova "Olmo". A foto limpa da cozinha 2 m estava na pasta do conjunto de 4 peças (`nkq7… (2)`); a da pasta da cozinha tem o botão do Google Lens e ficou de fora, assim como a arte com texto do conjunto 5 peças. Entram no fim da loja até o painel gravar |
| 14/12/2026 | Loja de roupas da Zizi Modas e Presentes (`/lojas/zizimodas`), mesma base da Estilo Fazendense adaptada para moda: 8 categorias com página própria, 32 peças de TESTE com artes SVG geradas por `scripts/gerar-artes-zizimodas.cjs`, fotos por cor, grade de tamanhos, provador por medidas (tabela de exemplo), sacola com cor e tamanho. Pedido em `zizi_pedidos` (código ZZ-XXXXX, 180 dias); painel com login `ZIZI_ADMIN_USER`/`ZIZI_ADMIN_PASSWORD` para pedidos e cadastro de peças (`zizi_produtos`, `zizi_fotos`). Sem WhatsApp da loja ainda: o pedido de teste vai para a NexuSync até preencher `STORE.whatsapp`. Fora do catálogo de templates e com noindex |
| 14/12/2026 | Zizi Modas, vitrine nova: 16 peças de demonstração com as fotos de `public/images/zizimodas/demo` (`demo.ts`, preços e fichas fictícios; o tricô listrado tem foto própria do preto e do rosa). Abertura editorial com a foto em arco que troca sozinha e selo girando, faixa de categorias, destaques redondos como no Instagram, carrossel "Looks da semana", grade com troca de cor no card, faixa vinho do Instagram e o provador por medidas no fim; saiu a fita métrica. Menus e filtros só mostram categoria com peça. O catálogo passou para a coleção `zizi_pecas` (a `zizi_produtos`, com as peças de teste em desenho, fica de lado); `seed.ts` e as artes SVG continuam só para o gerador |
| 14/12/2026 | Cardápio de Natal da Doces Vannylle em `/lojas/cardapio-vannylle` (demo com produtos e preços reais, tirados do PDF da loja): 14 doces em chocotones, travessas (pequena e grande), taças e tortas. Fotos, logo e ilustrações em aquarela saíram do próprio PDF para `public/images/cardapio-vannylle`. Abertura com "Natal" em pincel, mancha rosa, neve e enfeites balançando, carrossel de doces com setas e contagem dos dias até o fim das encomendas (21/12). "Para quantas pessoas é a sua ceia?" destaca os doces certos e já marca a travessa pequena ou grande. Sacola guardada no navegador e encomenda pelo WhatsApp com retirada em Sapucaia ou entrega, dia e pagamento; enquanto `STORE.whatsapp` estiver vazio, o pedido de teste vai para a NexuSync. Arquivos em `src/components/vannylle` |
