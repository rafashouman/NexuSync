import { JsonLd } from "@/components/JsonLd";
import { faqs, offer } from "@/components/servicos/vitrine18/content";
import Vitrine18Page from "@/components/servicos/vitrine18/Vitrine18Page";
import { breadcrumbs, faqSchema, serviceSchema } from "@/lib/seo";
import { nexuSyncMetadata } from "@/lib/site-metadata";

const path = "/vitrine-18";
const title = "Catálogo online para loja de Instagram com pedido no WhatsApp | NexuSync";
const description = `Seus ${offer.maxProducts} produtos mais vendidos num catálogo com o nome da sua loja. Pedido pronto no WhatsApp, endereço .com.br e ${offer.hostingMonths} meses no ar por R$ ${offer.price.replace(",00", "")}.`;

export const metadata = nexuSyncMetadata({ title, description, path });

export default function Page() {
  return (
    <>
      <JsonLd data={serviceSchema({ name: "Vitrine 18: catálogo online com pedido no WhatsApp", path, serviceType: "Criação de catálogo online", description })} />
      <JsonLd data={breadcrumbs(["Lojas virtuais e catálogos", "/lojas-virtuais"], ["Vitrine 18", path])} />
      <JsonLd data={faqSchema(faqs)} />
      <Vitrine18Page />
    </>
  );
}
