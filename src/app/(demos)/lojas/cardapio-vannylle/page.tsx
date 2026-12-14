import { CardapioVannylle } from "@/components/vannylle/CardapioVannylle";
import { STORE } from "@/components/vannylle/menu";
import { nexuSyncMetadata } from "@/lib/site-metadata";

export const metadata = nexuSyncMetadata({
  title: `${STORE.name} | Menu de Natal 2026`,
  description:
    "Chocotones trufados, travessas, taças, tortas e pudim da Doces Vannylle, em Sapucaia. Escolha os doces da ceia e mande a encomenda pelo WhatsApp.",
  path: STORE.path,
  noindex: true,
  image: "/images/cardapio-vannylle/taca.webp",
});

export default function CardapioVannyllePage() {
  return <CardapioVannylle />;
}
