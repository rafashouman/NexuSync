"use client";

import Image, { type ImageLoader } from "next/image";
import type { PhotoId } from "./data";

/** Pede ao Unsplash a foto já na largura certa (o imgix do Unsplash recorta e comprime). */
const unsplash: ImageLoader = ({ src, width, quality }) =>
  `${src}${src.includes("?") ? "&" : "?"}auto=format&fit=crop&w=${width}&q=${quality ?? 72}`;

type Props = {
  id: PhotoId;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Proporção do recorte, ex.: "4:5". Com zoom (fp-z), mostra um detalhe da mesma foto. */
  ratio?: string;
  zoom?: number;
};

export function Photo({ id, alt, sizes, className, priority, ratio, zoom }: Props) {
  const params = new URLSearchParams();
  if (ratio) params.set("ar", ratio);
  if (zoom) {
    params.set("crop", "focalpoint");
    params.set("fp-x", "0.5");
    params.set("fp-y", "0.5");
    params.set("fp-z", String(zoom));
  }
  const query = params.toString();
  return (
    <Image
      loader={unsplash}
      src={`https://images.unsplash.com/${id}${query ? `?${query}` : ""}`}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      priority={priority}
    />
  );
}
