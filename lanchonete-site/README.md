# Lanches da Restinga: cardápio online (projeto isolado)

Extraído do template `/templates/cardapio-lancheria` da NexuSync. Roda sozinho, na raiz (`/`), sem depender do repositório principal.

## Rodar

```bash
npm install
cp .env.example .env.local   # ajuste os valores
npm run dev                  # http://localhost:3000
npm run build && npm start
```

Sem `MONGODB_URI`, o desenvolvimento usa `mongodb://127.0.0.1:27017`. Sem banco, o pedido ainda é enviado pelo WhatsApp.

## Rotas

- `/` cardápio · `/item/[slug]` produto · `/pedido` sacola e envio · `/painel` painel de pedidos (login por `LANCHONETE_ADMIN_USER` / `LANCHONETE_ADMIN_PASSWORD`; padrão de demonstração: `euadmin` / `coxinha123`, troque antes de publicar).

## Onde mexer

- `src/components/lanchonete/menu-data.ts`: nome, WhatsApp, taxa de entrega, `siteUrl`, categorias, itens, adicionais e preços (valores em centavos).
- `src/components/lanchonete/lanchonete.module.css` e `painel.module.css`: todo o visual. Fontes em `fonts.ts` (Alfa Slab One + Figtree).
- `src/components/lanchonete/order.ts`: validação do pedido e mensagem do WhatsApp.
- `src/app/actions/`: server actions (gravar pedido e painel). `src/lib/`: Mongo, login do painel, estoque.
- `src/components/gestao/`: abas Cozinha, Estoque, Resultados e Insights do painel.
- `public/images/lanchonete/`: fotos de exemplo (créditos em `src/components/lanchonete/FOTOS.md`). Troque pelas fotos da casa.

## Para um cliente real

1. Troque `STORE` e os itens em `menu-data.ts`, e as fotos.
2. Defina `siteUrl` e as variáveis do `.env`; `COOKIE_SECURE=true` em HTTPS.
3. Os pedidos ficam na coleção `lanchonete_pedidos` e expiram após `retentionDays`.
