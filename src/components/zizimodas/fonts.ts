import { Bodoni_Moda, Jost } from "next/font/google";

/** Letras da Zizi Modas: Bodoni de revista de moda nos títulos (como o "Zizi" do logo), Jost no texto. */
export const ziziDisplay = Bodoni_Moda({ subsets: ["latin"], weight: ["500", "700"], style: ["normal", "italic"], variable: "--font-zizi-display", display: "swap" });
export const ziziText = Jost({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-zizi-text", display: "swap" });
