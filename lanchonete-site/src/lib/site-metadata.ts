import type { Metadata } from "next";
import { STORE } from "@/components/lanchonete/menu-data";

const previewImage = "/images/lanchonete/x-tudo.jpg";

export function siteMetadata({
  title,
  description,
  path,
  image = previewImage,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  /** Mantém a página fora dos resultados de busca (os links nela ainda são seguidos). */
  noindex?: boolean;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title,
      description,
      type: "website",
      locale: "pt_BR",
      siteName: STORE.name,
      url: path,
      images: [{ url: image, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
