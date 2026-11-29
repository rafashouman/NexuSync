import type { Metadata } from "next";
import RuaHome from "@/components/rua/RuaHome";
import { faqs } from "@/components/rua/content";

const title = "Catálogo, Cardápio e Loja Virtual | NexuSync";
const description =
  "Tecnologia para pequenos comércios: catálogo online, cardápio e loja virtual com sua marca. Facilite pedidos e organize sua presença digital.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://nexusync.online/" },
  openGraph: {
    title,
    description,
    url: "https://nexusync.online/",
    siteName: "NexuSync",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "https://nexusync.online/images/og-rua-acesa.jpg",
        width: 1200,
        height: 630,
        alt: "Rua Acesa: NexuSync, tecnologia para quem vive do comércio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://nexusync.online/images/og-rua-acesa.jpg"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "FAQPage",
      "@id": "https://nexusync.online/#faq",
      mainEntity: faqs.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
    {
      "@type": "Service",
      "@id": "https://nexusync.online/#solucoes",
      name: "Catálogos, cardápios e lojas virtuais",
      serviceType: "Soluções digitais para pequenos comércios",
      description,
      provider: { "@id": "https://nexusync.online/#organization" },
      areaServed: { "@type": "Country", name: "Brasil" },
      url: "https://nexusync.online/#entregaveis",
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <RuaHome />
    </>
  );
}
