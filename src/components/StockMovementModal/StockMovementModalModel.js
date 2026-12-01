import { useStock } from "../../context/StockContext.jsx";

/** Model da entrada e saída de estoque: grava o movimento (API ou mocks). */
export function useStockMovementModalModel() {
  const { registrarEntrada, registrarSaida } = useStock();
  return { registrarEntrada, registrarSaida };
}
