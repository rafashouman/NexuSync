# Apps futuros da NexuSync: plano

Status: **planejamento** (29/11/2026). Os nomes são **conceituais**: nenhum deles é produto aprovado nem aparece no site como disponível.

Filtro de entrada para qualquer app novo: **como isso ajuda um cliente nosso a vender, organizar ou crescer?** Se a resposta não for clara, não entra.

Segundo filtro: **módulo ou app?** Começa como módulo do painel (aba ao lado de Pedidos, Estoque e Resultados). Só vira app separado se tiver público fora da nossa plataforma ou precisar de cobrança própria.

---

## 1. Mapa atual

| Produto | Situação | Finalidade |
| --- | --- | --- |
| Plataforma NexuSync (catálogo, cardápio, loja) | Em uso | Operação comercial e vendas |
| Pedidos (painel) | Em uso na ferragem e na lancheria | Acompanhar pedidos por situação |
| **Estoque (painel)** | **Novo (29/11/2026)** | Saldo, mínimo, entradas/saídas, baixa automática |
| **Resultados (painel)** | **Novo (29/11/2026)** | Faturamento, pedidos, ticket médio, mais pedidos, horário de pico |
| VisionSync | Mantido | Relacionamento, WhatsApp, CRM e automações |
| ArcSync | Mantido | Produtividade e presença nas redes sociais |

---

## 2. Candidatos

Marque **Decisão** com `sim`, `não` ou `depois`. Esforço: P (até 1 semana), M (2 a 4 semanas), G (mais de 1 mês).

| # | Nome de trabalho | Problema que resolve | Para quem | Começa como | Esforço | Depende de | Decisão |
| --- | --- | --- | --- | --- | --- | --- | --- |
| F1 | **NexuSync Fidelidade** | Cliente compra uma vez e some | Food service, lojas de bairro | Módulo | M | Cadastro do cliente no pedido (telefone) | |
| F2 | **NexuSync Play** | Falta motivo para o cliente voltar | Todos | Módulo | M a G | Ver "Gamificação e Arcade — plano" | |
| F3 | **NexuSync Insights** | "Vendi bem este mês?" sem resposta | Todos | Já começou como aba Resultados | P por etapa | Resultados (pronto) | |
| F4 | **NexuSync Pedidos** (tela de cozinha / balcão) | Pedido some no WhatsApp; cozinha não vê a fila | Lancherias, pizzarias | Módulo | M | Painel de pedidos (pronto) | |
| F5 | **Catálogo do dono** (cadastro de produtos pelo lojista) | Hoje produtos e preços são cadastrados por nós no código | Todos | Módulo | G | Banco de produtos por loja | |
| F6 | **Cupons e promoções** | Promoção vira post e se perde | Todos | Módulo | P a M | F5 (preços no banco) | |
| F7 | **Avaliações pós-pedido** | Sem retorno do cliente; Google com poucas avaliações | Food service, serviços | Módulo | P | Telefone no pedido + VisionSync | |
| F8 | **Agenda** (já existe demo: Chronos) | Horários por mensagem | Salões, clínicas, serviços | App | M | Nada | |

### Notas por candidato

**F1 Fidelidade.** Cartão de pontos digital: a cada pedido concluído, um selo; com N selos, um prêmio definido pelo lojista. Identifica o cliente pelo telefone que ele já informa no pedido. MVP: selos automáticos na conclusão do pedido + mensagem no WhatsApp com o saldo. Ponto de atenção: LGPD (consentimento no pedido, opção de sair).

**F2 Play.** Detalhado no documento de gamificação. Encaixa com F1 e F6: o jogo dá cupom (F6), o cupom conta selo (F1).

**F3 Insights.** Evolução natural da aba Resultados, por etapas pequenas: (1) comparação mês a mês, (2) produtos parados (sem venda em 30 dias, cruzando com Estoque), (3) clientes que não voltam há 60 dias (precisa de F1), (4) resumo semanal no WhatsApp do lojista. Nunca prever venda nem prometer número.

**F4 Pedidos (cozinha).** Tela cheia para tablet na cozinha: fila por ordem de chegada, cronômetro por pedido, toque para avançar etapa, som suave quando chega pedido. Reaproveita os status já existentes (`novo → preparo → saiu → concluído`).

**F5 Catálogo do dono.** É o pré-requisito que mais destrava os outros (cupom, estoque ligado a preço, foto nova sem nos chamar). Hoje produtos vivem em arquivos `.ts` (`catalog-data.ts`, `menu-data.ts`, `data.ts`). Passar para banco por loja muda a arquitetura dos templates: planejar com cuidado e migrar uma loja por vez, começando pelo piloto.

**F6 Cupons.** Código, desconto (% ou valor), mínimo, validade, limite de uso. Aplicado no carrinho/checkout e mostrado na mensagem do WhatsApp.

**F7 Avaliações.** Depois de concluído, mensagem pedindo nota de 1 a 5; nota alta convida a avaliar no Google, nota baixa vai só para o lojista. Usar a mesma regra do Google: não filtrar quem pode avaliar lá (o convite vai para todos, a nota só muda o texto).

**F8 Agenda.** Fora do foco "comércio" (é mais serviços), mas já existe a demo e o pilar de profissionais liberais. Manter como app sob proposta, sem investimento novo agora.

---

## 3. Ordem recomendada

### 3.1 Prioridades definidas (29/11/2026)

| Ordem | Item | Reaproveita | Situação |
| --- | --- | --- | --- |
| 1 | **F4 Pedidos (cozinha)** | Fila e sons do Kobra Fire Reservas (`KobraTableBooking`) | **Feito** |
| 2 | **F5 Catálogo do dono** | Painéis com login, `gestao-stock.ts`, "modo dona" da Pitanga | **Feito na Total Lar** (foto por upload pendente) |
| 3 | **F3 Insights** | **PulseMetrics** (`PulseMetricsDashboard`) + `summarize()` da aba Resultados | **Feito (etapas 1 e 2)** |
| 4 | **F8 Agenda** | Motor da **Luzinete** (`luzinete/agenda.ts`, painel) + demo **Chronos** | **Feito (motor + Chronos)**; falta a aba Agenda no painel |

Depois disso, sem data: F6 Cupons → F1 Fidelidade → F2 Play → F7 Avaliações.

**1. F4 Cozinha (feito).** Tela `CozinhaView` em `src/components/gestao/`: colunas por etapa, fila por ordem de chegada, cronômetro por pedido (atenção na metade da meta, alerta acima da meta), um toque para avançar, aviso sonoro suave quando chega pedido (som começa desligado), tela cheia e "manter tela ligada" (Wake Lock). Sons extraídos do Kobra para `src/lib/audio/kitchen-sound.ts`, compartilhados pelos dois. Uso:
- **Lancheria** (`/templates/cardapio-lancheria/painel`): aba **Cozinha** com os pedidos reais; atualiza a cada 8 s nessa aba.
- **Kobra Fire** (`/templates/reservas`, aba de pedidos): mesma tela em modo demonstração. Saíram os números inventados que estavam lá ("+18,4% vs ontem", "13m 40s", "R$ 89,40", faturamento somado a R$ 1.840,50 fixos).

**2. F5 Catálogo do dono (feito na Total Lar em 29/11/2026; falta envio de foto e levar para a lancheria).** Recomendo começar pela **Total Lar**: é cliente real, tem 52 produtos e preço muda mais que em cardápio.
- **Dados:** coleção `<loja>_produtos` no Mongo; o arquivo atual (`catalog-data.ts`) vira a semente da primeira carga e o plano B se o banco cair.
- **Painel:** aba **Produtos** (lista com busca, editar nome, preços, categoria, selo, foto, ativo/inativo; criar e duplicar). Foto: upload com redimensionamento para WebP.
- **Site:** páginas leem do banco com cache e invalidam ao salvar (ler `node_modules/next/dist/docs/` sobre `use cache`/`cacheTag` antes de implementar, porque o projeto usa `cacheComponents`). Rotas estáticas por produto passam a ser geradas a partir do banco.
- **Pedido:** o servidor continua pegando preço do catálogo, agora do banco. Estoque passa a poder esconder produto zerado (opção por loja).
- **Riscos:** URL do produto (slug) não pode mudar depois de publicada sem redirecionamento; imagens de prévia (`/produto/[slug]/imagem`) precisam acompanhar.

**3. F3 Insights com o PulseMetrics (feito em 29/11/2026, etapas 1 e 2; falta o resumo semanal no WhatsApp e clientes que não voltam, que depende da Fidelidade).** Hoje o PulseMetrics é um painel bonito com séries inventadas. Proposta: ele vira a **tela cheia de Insights** da plataforma, com o visual e os sons dele, alimentado pelos mesmos dados da aba Resultados.
- **Demo** (`/pulsemetrics`): pedidos fictícios do gerador de demonstração, com aviso.
- **Painéis reais:** botão "Ver Insights" abre a tela com os pedidos da loja.
- **Etapa 1:** comparação mês a mês, dia da semana mais forte, horário de pico, ticket médio por canal (entrega/retirada).
- **Etapa 2:** produtos parados (sem venda em 30 dias, cruzando com Estoque) e itens que mais vendem junto.
- **Regra:** nada de previsão nem meta inventada; todo número vem de pedido registrado.

**4. F8 Agenda com Luzinete + Chronos (feito em 29/11/2026: motor em `components/agenda/engine.ts`, Luzinete migrada sem mudança de comportamento, Chronos como demo de salão; falta a aba Agenda no painel).** A Luzinete já tem o motor completo (grade semanal, bloqueios, antecedência mínima, janela de dias, duração e intervalo, reserva no Mongo e painel com cancelamento). O Chronos tem a cara de salão, mas depende de login do Firebase para reservar.
- Generalizar `luzinete/agenda.ts` em `src/components/agenda/` com configuração por negócio (serviços com duração própria, profissionais, grade, bloqueios).
- Chronos vira a demonstração "salão" desse motor, sem login do Firebase (nome e WhatsApp, como na Luzinete).
- Painel de agenda entra como aba do mesmo painel (Agenda · Resultados), para quem vende serviço.

## 4. O que fica de fora (por enquanto)

Emissão fiscal, PDV, integração com ERPs e marketplaces: dependem de homologação e parceiros. Ficam marcados como "ainda não disponível" na `/plataforma` até haver decisão comercial e técnica.

## 5. Decisões que preciso de você

1. ~~Ordem da seção 3~~: definida em 29/11/2026 (cozinha, catálogo do dono, Insights, agenda).
2. ~~F5: começar pela Total Lar~~ (confirmado e feito).
3. Fidelidade e cupons entram na mensalidade ou como adicional?
4. Algum nome de trabalho já pode virar nome oficial?
