import { JsonLd } from "@/components/JsonLd";
import AppsPage from "@/components/servicos/apps/AppsPage";
import { breadcrumbs, serviceSchema } from "@/lib/seo";
import { nexuSyncMetadata } from "@/lib/site-metadata";

const path = "/apps";
const title = "Aplicativos para Pequenos Comércios: Agenda, Gestão e Campanhas | NexuSync";
const description = "Agenda online, painel de gestão, WhatsApp com CRM e campanhas gamificadas para pequenos comércios. Ferramentas para vender, organizar e crescer.";

export const metadata = nexuSyncMetadata({ title, description, path });

export default function Page() {
  return (
    <>
      <JsonLd data={serviceSchema({ name: "Aplicativos NexuSync", path, serviceType: "Aplicativos de gestão, atendimento e campanhas para pequenos comércios", description })} />
      <JsonLd data={breadcrumbs(["Aplicativos", path])} />
      <AppsPage />
    </>
  );
}
