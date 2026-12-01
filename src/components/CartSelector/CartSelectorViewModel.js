import { useCartSelectorModel } from "./CartSelectorModel.js";

/** ViewModel do seletor de carrinho: opções da lista, troca e "+" para criar um novo. */
export function useCartSelectorViewModel() {
  const model = useCartSelectorModel();
  return {
    valor: model.carrinhoAtual.id,
    opcoes: model.carrinhos.map((item) => ({ valor: item.id, rotulo: item.nome })),
    trocar: (valor) => model.trocarCarrinho(Number(valor)),
    criar: model.criarCarrinho,
  };
}
