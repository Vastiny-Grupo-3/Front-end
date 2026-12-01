import { useStock } from "../../context/StockContext.jsx";

/** Model da grade de produtos: produtos e categorias (API ou mocks) e recarga. */
export function useProductBrowserModel() {
  const { produtos, categorias, status, recarregar } = useStock();
  return { produtos, categorias, status, recarregar };
}
