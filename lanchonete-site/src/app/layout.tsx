import type { Metadata } from "next";
import DemoShell, { DEMO_CONTENT_ID } from "@/components/ui/DemoShell";
import { MenuFooter } from "@/components/lanchonete/Chrome";
import { STORE } from "@/components/lanchonete/menu-data";
import { lancheFonts } from "@/components/lanchonete/fonts";
import s from "@/components/lanchonete/lanchonete.module.css";
import { TemplateFx } from "@/components/templates/TemplateFx";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(STORE.siteUrl),
  title: `${STORE.name} | Cardápio online`,
  description:
    "Cardápio online de lanchonete com churrasquinho, sanduíches, pastéis, bebidas e sobremesas. O pedido é registrado e enviado pelo WhatsApp.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`scroll-smooth ${lancheFonts}`}>
      <body className="antialiased">
        <DemoShell>
          <div id="lanche-root" className={`${s.page} ${lancheFonts}`}>
            <TemplateFx rootId="lanche-root" />
            <main id={DEMO_CONTENT_ID}>{children}</main>
            <MenuFooter />
          </div>
        </DemoShell>
      </body>
    </html>
  );
}
