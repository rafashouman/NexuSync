import { nexuSyncMetadata } from "@/lib/site-metadata";

export const metadata = nexuSyncMetadata({
  title: "Loja de roupas e acessórios | Demonstração Vortex Atelier",
  description:
    "Loja de camisetas, manga longa e acessórios com página para cada peça, sacola e o pedido pronto no WhatsApp. Demonstração NexuSync.",
  path: "/templates/streetwear",
  noindex: true,
});

export default function StreetwearLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
