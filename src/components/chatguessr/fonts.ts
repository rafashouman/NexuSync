import { Special_Elite } from "next/font/google";

/** Tipografia estilo Traveling Typewriter definida no Moodboard. */
export const typewriter = Special_Elite({ subsets: ["latin"], weight: "400", display: "swap" });
export const poster = typewriter;

/** Famílias para desenhar texto nas texturas de canvas. */
export const FONT = {
  type: typewriter.style.fontFamily,
  poster: typewriter.style.fontFamily,
};
