import { JsonLd } from "@/components/JsonLd";
import ProjetosPage from "@/components/servicos/projetos/ProjetosPage";
import { PROJECTS_PATH } from "@/data/commercialRoutes";
import { breadcrumbs } from "@/lib/seo";
import { nexuSyncMetadata } from "@/lib/site-metadata";

const title = "Projetos: Catálogos, Cardápios e Lojas Virtuais | NexuSync";
const description = "Conheça projetos e demonstrações da NexuSync por tipo de negócio: catálogo para ferragens, cardápio para lancherias e loja virtual para o varejo.";

export const metadata = nexuSyncMetadata({ title, description, path: PROJECTS_PATH });

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbs(["Projetos", PROJECTS_PATH])} />
      <ProjetosPage />
    </>
  );
}
