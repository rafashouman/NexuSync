"use client";

import { createContext, useContext } from "react";
import { CATEGORIES, PRODUCTS, type Product } from "./catalog";

/** Catálogo atual da loja (cadastrado no painel), entregue pelo layout aos componentes do navegador. */
const CatalogContext = createContext<readonly Product[]>(PRODUCTS);

export function CatalogProvider({ products, children }: { products: readonly Product[]; children: React.ReactNode }) {
  return <CatalogContext.Provider value={products}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);

/** Só as categorias que têm peça no catálogo agora (menus, filtros e destaques não mostram categoria vazia). */
export function useCategories() {
  const catalog = useCatalog();
  return CATEGORIES.filter((c) => catalog.some((p) => p.category === c.slug));
}
