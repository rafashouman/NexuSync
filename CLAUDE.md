# NexuSync

Site da agência NexuSync (Rafael Shouman): tecnologia para o comércio (catálogo, cardápio, loja virtual, plataforma de gestão), com design, motion, tráfego e apps como complementos. Stack: Next.js 16 (App Router), React 19, Tailwind 4 e CSS Modules, three.js (a Rua Acesa usa three direto), framer-motion nas demos, MongoDB, nodemailer. Publicação na VPS feita à parte: o push na `main` não dispara deploy e o GitHub Actions não é mais usado. O `scripts/deploy-nexusync.sh` publica o que está na `main` do GitHub (serviço systemd `nexusync`).

## Regras de trabalho (não negociáveis)

- Trabalhe sempre na `main`. Nunca crie branches sem eu pedir.
- Nunca faça `push` sem minha autorização explícita. Commit local só quando eu pedir.
- Antes de apagar ou sobrescrever algo, olhe o que está lá.

## Comunicação

- Fale comigo em português do Brasil, direto e sem enrolação. Dê uma recomendação, não um cardápio de opções.
- Mensagens de commit em inglês, no imperativo, uma linha descritiva (ex.: "Fix heading order and text contrast on the home").
- Textos do site, comentários de conteúdo e docs em português.

## Next.js

Esta versão do Next tem mudanças que quebram o que você conhece. Antes de mexer em rotas, metadata, cache ou configuração, leia o guia relevante em `node_modules/next/dist/docs/`. O bloco em `AGENTS.md` é gerado pelo `next dev`; não o remova.

## Estrutura

- `src/app/(site)`: site público e páginas internas. `(demos)` e `(demos-apps)`: demos e apps de exemplo. `admin`: painel (orçamentos). `actions`: server actions.
- `src/components`, `src/data`, `src/lib`, `src/store`.
- `docs/`: índice em `docs/README.md` (plano, Rua Acesa, marca e copy, personas, produtos). Leia antes de decidir copy, posicionamento ou design. Um assunto, um documento: atualize o existente em vez de criar outro.
- `scripts/`: verificações (`check-public-routes.cjs`, `test-*.cjs`), deploy e utilitários de mídia.
- `tools/rua-blender`: montagem dos pacotes 3D da rua.

## Posicionamento e copy

- Tecnologia para o comércio: o carro-chefe é catálogo, cardápio e loja virtual, mais sites e landing pages. Design, motion, tráfego, busca no Google, gamificação e apps são complementos, com tráfego pago por último. Dor primeiro, sem jargão ("SEO" não aparece na página).
- Nunca inventar preços, descontos, depoimentos, urgência ou resultados. Sem depoimento provisório. Módulo que não existe nunca aparece como disponível. Detalhes em `docs/Marca e copy.md`.
- Preços vêm só de `src/data/` (`sitePlans.ts`, `appPlans.ts`, `designPlans.ts`, `marketingPlans.ts`); nunca escreva valor à mão na página.
- Orçamento: use `QuoteLink` (`/contato?interest=…&source=…#orcamento`). WhatsApp: `waLink()` em `src/lib/site-config.ts`. Eventos: `trackAnalyticsEvent()` em `src/lib/analytics.ts`.

## Design

- Base azul-noite. Âmbar = visível/aceso/ação (CTAs). Azul-sinal/ciano do logo = busca. Sem lima e sem roxo, em lugar nenhum (incluindo ícones e logo).
- Tipografia: Archivo (títulos), Inter (texto), JetBrains Mono (rótulos). Botões retangulares com bloco de seta separado.
- Cuide de contraste, ordem de headings e acessibilidade; já foram corrigidos antes e não devem regredir.
- A home (Rua Acesa, cena 3D) não deve pesar no caminho crítico: carregue 3D e animações com `dynamic`/lazy.

## Antes de dizer que terminou

- Rode `npm run lint` e `npm run build` (usa webpack) quando a mudança tocar código.
- Mudou páginas ou rotas públicas? Rode `node scripts/check-public-routes.cjs`. Mudou orçamento? `node scripts/test-quote-validation.cjs`. Mudou a rua? `node scripts/test-rua-nomes.cjs` e `test-rua-journey.cjs`. Mudou gestão, insights, agenda ou produtos? O `test-*.cjs` correspondente.
- Páginas novas precisam de metadata, Open Graph, entrada no sitemap e structured data coerente com as existentes.
- Atualize `docs/Nexusync_Plano_de_Desenvolvimento.md` quando concluir ou mudar uma etapa do plano.
