import { usePageHeaderModel } from "./PageHeaderModel.js";

/** ViewModel do cabeçalho: o ícone de carrinho sempre abre o modal TL02. */
export function usePageHeaderViewModel() {
  const { abrirModal } = usePageHeaderModel();
  return { abrirCarrinho: abrirModal };
}
