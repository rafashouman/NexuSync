import { Barlow, Barlow_Condensed } from "next/font/google";

/** Letras da demonstração Estilo Fazendense: condensada de placa de loja nos títulos, Barlow no texto. */
export const estiloDisplay = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-estilo-display", display: "swap" });
export const estiloText = Barlow({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-estilo-text", display: "swap" });
