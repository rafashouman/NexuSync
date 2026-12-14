import { Painel } from "@/components/zizimodas/Painel";
import { STORE, painelPath } from "@/components/zizimodas/catalog";
import { nexuSyncMetadata } from "@/lib/site-metadata";

export const metadata = nexuSyncMetadata({
  title: `Painel da loja | ${STORE.name}`,
  description: "Área restrita da loja para acompanhar os pedidos e cadastrar as peças do catálogo.",
  path: painelPath,
  noindex: true,
});

export default function PainelPage() {
  return <Painel />;
}
