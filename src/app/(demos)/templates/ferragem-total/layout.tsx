import { Suspense } from "react";
import { DEMO_CONTENT_ID } from "@/components/ui/DemoShell";
import { DomainBar } from "@/components/ferragem/DomainBar";
import { StoreFooter, StoreHeader } from "@/components/ferragem/StoreChrome";
import s from "@/components/ferragem/ferragem.module.css";
import { ruaFonts } from "@/components/rua/fonts";
import { TemplateFx } from "@/components/templates/TemplateFx";
import { CatalogProvider } from "@/components/ferragem/catalog-context";
import { getCatalog } from "@/lib/ferragem-catalog";

export default async function FerragemLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const products = await getCatalog();
  return (
    <CatalogProvider products={products}>
    <div id="ferragem-root" className={`${s.page} ${ruaFonts}`}>
      <TemplateFx rootId="ferragem-root" />
      <Suspense fallback={<div className={s.demoBar} />}>
        <DomainBar />
      </Suspense>
      <Suspense fallback={null}>
        <StoreHeader />
      </Suspense>
      <main id={DEMO_CONTENT_ID}>{children}</main>
      <StoreFooter />
    </div>
    </CatalogProvider>
  );
}
