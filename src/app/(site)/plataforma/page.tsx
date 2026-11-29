import { JsonLd } from "@/components/JsonLd";
import PlataformaPage from "@/components/servicos/plataforma/PlataformaPage";
import { PLATFORM_PATH } from "@/data/commercialRoutes";
import { breadcrumbs, serviceSchema } from "@/lib/seo";
import { nexuSyncMetadata } from "@/lib/site-metadata";

const title = "Plataforma para Gerenciar seu Comércio Online | NexuSync";
const description = "Produtos, pedidos e módulos de gestão numa plataforma própria, com design, campanhas e gamificação para levar mais clientes até sua vitrine.";

export const metadata = nexuSyncMetadata({ title, description, path: PLATFORM_PATH });

export default function Page() {
  return (
    <>
      <JsonLd data={serviceSchema({ name: "Plataforma NexuSync", path: PLATFORM_PATH, serviceType: "Plataforma de gestão e vendas para pequenos comércios", description })} />
      <JsonLd data={breadcrumbs(["Plataforma", PLATFORM_PATH])} />
      <PlataformaPage />
    </>
  );
}
