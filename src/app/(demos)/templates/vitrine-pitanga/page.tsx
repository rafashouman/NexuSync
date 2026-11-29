import { PitangaStore } from "@/components/vitrine/PitangaStore";
import { nexuSyncMetadata } from "@/lib/site-metadata";

export const metadata = nexuSyncMetadata({
  title: "Vitrine 18 com pedido no WhatsApp | Demo Ateliê Pitanga",
  description:
    "Demonstração da Vitrine 18 NexuSync: 18 peças com foto, página de cada peça com cor e tamanho, modo dona para trocar preço e marcar esgotado, e o pedido pronto no WhatsApp.",
  path: "/templates/vitrine-pitanga",
  noindex: true,
});

export default function VitrinePitangaPage() {
  return <PitangaStore />;
}
