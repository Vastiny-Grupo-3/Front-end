import { useStock } from "../../context/StockContext.jsx";
import { salvarImagem } from "../../services/imagens.js";

/** Model da pasta Entrada: categorias, gravação de produtos e envio da imagem (API ou mocks). */
export function useEntradaModel() {
  const { categorias, cadastrarProduto, editarProduto } = useStock();
  return { categorias, cadastrarProduto, editarProduto, salvarImagem };
}
