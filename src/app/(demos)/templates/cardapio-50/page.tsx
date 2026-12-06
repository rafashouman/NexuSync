import { Cardapio50 } from "@/components/cardapio50/Cardapio50";
import { JsonLd } from "@/components/JsonLd";
import { Header50 } from "@/components/cardapio50/Chrome50";
import { CATEGORIES, ITEMS, STORE } from "@/components/cardapio50/menu50";
import { nexuSyncMetadata } from "@/lib/site-metadata";

const SITE = "https://nexusync.online";
const PATH = STORE.basePath;

export const metadata = nexuSyncMetadata({
  title: "Cardápio Farofa Burguer | Demo Cardápio 50",
  description:
    "Cardápio da Farofa Burguer: hambúrguer no pão de sal, picanha, cachorro-quente, açaí e batata frita. Escolha, diga se é entrega ou retirada e envie pelo WhatsApp.",
  path: PATH,
  noindex: true,
  image: STORE.logo,
});

export default function Cardapio50Page() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Menu",
          name: `Cardápio ${STORE.name}`,
          url: `${SITE}${PATH}`,
          inLanguage: "pt-BR",
          hasMenuSection: CATEGORIES.map((category) => ({
            "@type": "MenuSection",
            name: category.name,
            hasMenuItem: ITEMS.filter((item) => item.category === category.slug).map((item) => ({
              "@type": "MenuItem",
              name: item.name,
              description: item.description,
              offers: { "@type": "Offer", price: (item.price / 100).toFixed(2), priceCurrency: "BRL" },
            })),
          })),
        }}
      />
      <Header50 />
      <Cardapio50 />
    </>
  );
}
