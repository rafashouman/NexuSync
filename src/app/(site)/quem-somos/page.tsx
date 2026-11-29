import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import SobrePage from "@/components/servicos/sobre/SobrePage";
import { breadcrumbs } from "@/lib/seo";

const title = "Quem somos | NexuSync: presença digital com personalidade";
const description = "A NexuSync coloca pequenos comércios online com catálogo, cardápio ou loja virtual próprios. Design e divulgação complementam a solução, com identidade e atendimento próximo.";

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: "https://nexusync.online/quem-somos" },
  openGraph: {
    title, description, url: "https://nexusync.online/quem-somos", type: "website", locale: "pt_BR", siteName: "NexuSync",
    images: [{ url: "https://nexusync.online/images/og-nexusync.jpg", alt: "NexuSync — Soluções digitais" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["https://nexusync.online/images/og-nexusync.jpg"] },
};

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbs(["Quem somos", "/quem-somos"])} />
      <SobrePage />
    </>
  );
}
