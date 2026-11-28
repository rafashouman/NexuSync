import { ruaFonts } from "@/components/rua/fonts";
import { pitangaSerif } from "@/components/vitrine/fonts";
import { VitrineDemo } from "@/components/vitrine/VitrineDemo";
import { nexuSyncMetadata } from "@/lib/site-metadata";

export const metadata = nexuSyncMetadata({
  title: "Vitrine 18 com pedido no WhatsApp | Demo Ateliê Pitanga",
  description:
    "Demonstração da Vitrine 18 NexuSync: 18 peças de uma loja fictícia, escolha de cor e tamanho, modo dona para trocar preço e marcar esgotado, e o pedido pronto no WhatsApp.",
  path: "/templates/vitrine-pitanga",
  noindex: true,
});

export default function VitrinePitangaPage() {
  return (
    <main className={`${ruaFonts} ${pitangaSerif.variable}`}>
      <VitrineDemo />
    </main>
  );
}
