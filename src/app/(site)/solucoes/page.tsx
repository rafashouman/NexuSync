import { JsonLd } from "@/components/JsonLd";
import LojasPage from "@/components/servicos/lojas/LojasPage";
import { COMMERCE_PATH } from "@/data/commercialRoutes";
import { shopFaqs } from "@/data/shopFaqs";
import { breadcrumbs, faqSchema, serviceSchema } from "@/lib/seo";
import { nexuSyncMetadata } from "@/lib/site-metadata";

const title = "Catálogo Online, Cardápio e Loja Virtual para seu Comércio | NexuSync";
const description = "Coloque seu comércio online com catálogo, cardápio ou loja virtual com sua marca e sistema próprio. Design e divulgação complementam a solução. Conheça os formatos.";

export const metadata = nexuSyncMetadata({ title, description, path: COMMERCE_PATH });

export default function Page() {
  return (
    <>
      <JsonLd data={serviceSchema({ name: "Catálogo, cardápio e loja virtual", path: COMMERCE_PATH, serviceType: "Soluções digitais para o comércio", description })} />
      <JsonLd data={breadcrumbs(["Soluções para o comércio", COMMERCE_PATH])} />
      <JsonLd data={faqSchema(shopFaqs.map(({ q, a }) => [q, a] as const))} />
      <LojasPage />
    </>
  );
}
