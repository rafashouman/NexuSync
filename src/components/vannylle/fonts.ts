import { Great_Vibes, Montserrat, Playfair_Display } from "next/font/google";

/** Letras do cardápio impresso: pincel para "Natal", Playfair nos títulos e preços, Montserrat no texto. */
export const vanScript = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-van-script", display: "swap" });
export const vanDisplay = Playfair_Display({ subsets: ["latin"], weight: ["500", "700"], style: ["normal", "italic"], variable: "--font-van-display", display: "swap" });
export const vanText = Montserrat({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-van-text", display: "swap" });
