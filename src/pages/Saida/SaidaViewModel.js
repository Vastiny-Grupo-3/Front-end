import { useState } from "react";

/** ViewModel da Saída (TL14): pesquisa e produto escolhido para dar baixa. */
export function useSaidaViewModel() {
  const [pesquisa, setPesquisa] = useState("");
  const [produto, setProduto] = useState(null);

  return {
    pesquisa,
    setPesquisa,
    propsDoCard: (item) => ({ aoDarBaixa: () => setProduto(item) }),
    produto,
    fechar: () => setProduto(null),
  };
}
