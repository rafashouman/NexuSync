import { DEMO_CONTENT_ID } from "@/components/ui/DemoShell";
import { DemoBar50, Footer50 } from "@/components/cardapio50/Chrome50";
import c from "@/components/cardapio50/cardapio50.module.css";
import { lancheFonts } from "@/components/lanchonete/fonts";
import s from "@/components/lanchonete/lanchonete.module.css";
import { TemplateFx } from "@/components/templates/TemplateFx";

export default function Cardapio50Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div id="lanche-root" className={`${s.page} ${c.theme} ${lancheFonts}`}>
      <TemplateFx rootId="lanche-root" />
      <DemoBar50 />
      <main id={DEMO_CONTENT_ID}>{children}</main>
      <Footer50 />
    </div>
  );
}
