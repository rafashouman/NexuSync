"use client";

import { createContext, useContext } from "react";
import { PRODUCTS, type Product } from "./catalog-data";

/** Catálogo atual da loja (cadastrado no painel), entregue pelo layout aos componentes do navegador. */
const CatalogContext = createContext<readonly Product[]>(PRODUCTS);

export function CatalogProvider({ products, children }: { products: readonly Product[]; children: React.ReactNode }) {
  return <CatalogContext.Provider value={products}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
