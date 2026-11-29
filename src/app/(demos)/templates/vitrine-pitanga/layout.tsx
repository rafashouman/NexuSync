import { ruaFonts } from "@/components/rua/fonts";
import { pitangaSerif } from "@/components/vitrine/fonts";

/** Fontes e alvo do "Pular para o conteúdo" da vitrine e das páginas de peça. */
export default function VitrinePitangaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main id="conteudo" className={`${ruaFonts} ${pitangaSerif.variable}`}>
      {children}
    </main>
  );
}
