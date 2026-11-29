import { JsonLd } from "@/components/JsonLd";
import ContatoPage from "@/components/servicos/contato/ContatoPage";
import { breadcrumbs } from "@/lib/seo";
import { nexuSyncMetadata } from "@/lib/site-metadata";

export const metadata = nexuSyncMetadata({
  title: "Contato e orçamento | NexuSync",
  description: "Conte o que você vende. Fale com a NexuSync sobre catálogo, cardápio ou loja virtual, com design e divulgação como complementos da sua solução.",
  path: "/contato",
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbs(["Contato e orçamento", "/contato"])} />
      <ContatoPage />
    </>
  );
}
