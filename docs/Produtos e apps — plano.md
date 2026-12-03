# Produtos e apps: plano

Atualizado em 03/12/2026. Reúne os antigos "Apps futuros" e "Gamificação e Arcade". Nomes de módulos são **de trabalho**; nada planejado aparece no site como disponível.

**Filtros para algo novo:**
1. Como isso ajuda um cliente nosso a vender, organizar ou crescer? Sem resposta clara, não entra.
2. Começa como módulo do painel. Só vira app separado com público fora da plataforma ou cobrança própria.

## 1. Situação

| # | Módulo | Situação | Falta |
| --- | --- | --- | --- |
| F4 | Cozinha | Feito (lancheria e Kobra) | testar em tablet real |
| F5 | Catálogo do dono | Feito na Total Lar | envio de foto, categorias editáveis, lancheria |
| F3 | Insights | Feito (etapas 1 e 2) | resumo semanal no WhatsApp; clientes que não voltam (depende de F1) |
| F8 | Agenda | Feito (motor, Luzinete, Chronos) | aba Agenda no painel, pedir WhatsApp e avisar o profissional no Chronos |
| — | Estoque e Resultados | Feito | testar com o banco de produção |
| M6 | Acenda a Rua | Feito na home (03/12/2026) | medir |
| F6 | Cupons | Planejado | depende de preços no banco (F5) |
| F1 | Fidelidade | Planejado | consentimento no pedido (LGPD) |
| F2 | Play (gamificação) | Planejado | seção 3 |
| F7 | Avaliações pós-pedido | Planejado | VisionSync |

**Ordem:** terminar o que falta em F5 e F8 → F6 Cupons → F1 Fidelidade → F2 Play → F7 Avaliações. Sem data.

## 2. Os próximos módulos

- **F6 Cupons:** código, desconto em % ou valor, mínimo, validade e limite. Aplicado no carrinho e mostrado na mensagem do WhatsApp.
- **F1 Fidelidade:** selo a cada pedido concluído, prêmio definido pelo lojista, cliente identificado pelo telefone do pedido. Precisa de consentimento e opção de sair.
- **F7 Avaliações:** depois do pedido, nota de 1 a 5. O convite para o Google vai para todos; a nota só muda o texto.
- **F3, etapa seguinte:** resumo semanal no WhatsApp. Nunca prever venda nem inventar meta: todo número vem de pedido registrado.
- **F5 nas outras lojas:** uma por vez. O slug do produto não muda depois de publicado sem redirecionamento; a prévia da página precisa acompanhar.

## 3. Gamificação (Play)

Não existe página "Desenvolvimento de jogos". O jogo é um motivo para o cliente do lojista voltar.

- **Experiências NexuSync:** apresentam a marca (Acenda a Rua, `/arcade`). Regras nossas.
- **Gamificação comercial:** no catálogo, cardápio ou loja do cliente. Prêmio e regras do lojista.

**Um jogo = mecânica + skin + regras + recompensa.** A mecânica é escrita uma vez; o resto é configuração.

| # | Mecânica | Exemplo | Para quem | Esforço | Situação |
| --- | --- | --- | --- | --- | --- |
| M3 | Girar | Roleta da casa (base: PulseSpin) | Todos | Baixo | 1º da fila |
| M4 | Memória | Memória do cardápio (base: Memory Matrix) | Todos | Baixo | 1º da fila |
| M1 | Montar | Monte seu hambúrguer, Pizza perfeita | Food service | Médio | 2º |
| M2 | Encontrar | Caça às ferramentas, Caça às ofertas | Ferragens, lojas | Médio | 3º |
| M5 | Quiz | Quanto você conhece a casa? | Todos | Baixo | depois |
| M7 | Raspadinha | Raspadinha da semana | Todos | Baixo | depois |
| M8 | Arcade com skin | VoxelVaders, Arkanoid | Campanhas | Baixo | depois |
| M6 | Acender | Acenda a Rua | Institucional | — | **feito** |

**Núcleo Play (escrito uma vez):**
- Estados: carregando → instruções → jogando → pausa → resultado → resgate. Pausa quando a aba some.
- Toque primeiro; nenhuma mecânica depende só de arrastar ou só de teclado.
- 2D por padrão dentro de cardápio e catálogo; 3D só no `/arcade` e na home, sempre fora do caminho crítico.
- Som suave, mudo até o primeiro toque. Menos movimento respeitado. Sempre há um jeito de participar sem jogar.
- Eventos `play_start`, `play_finish`, `play_win`, `reward_claim`, sem dados pessoais.
- Prêmio vira código curto (sem 0/O e 1/I) com "Usar no pedido".

**Antes de prêmio real (obrigatório):** resultado conferido no servidor; limite por telefone e IP; cupom de uso único com validade; prêmio e regras visíveis antes de jogar.

**Painel do lojista:** ligar a campanha, prêmio, período, quantos jogaram, ganharam e usaram o cupom no pedido (a métrica que prova valor).

**`/arcade` novo:** abertura "Dê ao cliente mais um motivo para voltar", jogos por segmento, como funciona no negócio dele, o que ele define, chamada para o contato. Sem promessa de resultado. Manter um só entre `/pulse-arkanoid` e `/arknoid`.

**Fases:** núcleo + M3 e M4 → novo `/arcade` → M1 na lancheria piloto → aba Campanhas → M2.

**Padrões de arquivo:** 3D até ~1,5 MB por jogo, carregado só ao abrir; pixel art em escala inteira; som até 40 KB por efeito; pasta planejada `public/play/<skin>/`.

## 4. Fora por enquanto

Emissão fiscal, PDV, ERPs e marketplaces: dependem de homologação e parceiros. Na `/plataforma` aparecem como ainda não disponíveis.

## 5. Decisões abertas

1. Fidelidade e cupons entram na mensalidade ou são adicional?
2. Algum nome de trabalho já vira oficial?
3. Primeira leva de mecânicas: confirma M3 e M4?
4. Cyber Tarot sai do `/arcade`?
5. Prêmio real já no piloto ou primeiro só diversão?
6. `/arcade` indexado ou página de apoio?
7. Onde estão os assets de pixel art, se forem usados?
