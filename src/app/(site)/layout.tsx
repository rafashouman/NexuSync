import type { Metadata } from "next";
import { SiteChrome } from "@/components/home/SiteChrome";


import { DemoFrame } from "@/components/ui/DemoFrame";


export const metadata: Metadata = {
  title: "NexuSync | Catálogos, Cardápios e Lojas Virtuais",
  description: "Catálogo, cardápio e loja virtual com sua marca e tecnologia própria. Soluções para pequenos comércios, com design e divulgação para apoiar suas vendas.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "NexuSync",
    title: "NexuSync | Tecnologia para o comércio",
    description:
      "Catálogos, cardápios e lojas virtuais para facilitar a escolha, os pedidos e os orçamentos dos seus clientes.",
    images: [
      {
        url: "/images/og-nexusync.jpg",
        width: 1200,
        height: 630,
        alt: "Exemplo de site desenvolvido pela NexuSync",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "NexuSync | Tecnologia para o comércio",
    description:
      "Catálogos, cardápios e lojas virtuais para facilitar a escolha, os pedidos e os orçamentos dos seus clientes.",
    images: ["/images/og-nexusync.jpg"],
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://nexusync.online/#organization",
      name: "NexuSync",
      url: "https://nexusync.online/",
      logo: "https://nexusync.online/images/logo-text.png",
      email: "contato@nexusync.online",
      description: "A NexuSync coloca o catálogo, o cardápio ou a loja do pequeno negócio online com sistema próprio. Design, conteúdo e divulgação complementam a solução.",
      areaServed: { "@type": "Country", name: "Brasil" },
      knowsAbout: ["Catálogo online", "Cardápio online", "Loja virtual", "Design", "Divulgação para pequenos comércios"],
      sameAs: ["https://www.instagram.com/nexusync_company/"],
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+5551993583936",
        contactType: "customer service",
        availableLanguage: ["Portuguese"],
      },
    },
    {
      "@type": "WebSite",
      "@id": "https://nexusync.online/#website",
      url: "https://nexusync.online/",
      name: "NexuSync",
      inLanguage: "pt-BR",
      publisher: { "@id": "https://nexusync.online/#organization" },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />
      <div className="nexusync-site">
      <DemoFrame>
        <SiteChrome>{children}</SiteChrome>
      </DemoFrame>
      </div>
    </>
  );
}
