import { useState } from "react";

/** ViewModel da Entrada (TL13): pesquisa e qual modal está aberto. */
export function useEntradaViewModel() {
  const [pesquisa, setPesquisa] = useState("");
  // modal: { tipo: "novo" | "editar" | "adicionar", produto? } | null
  const [modal, setModal] = useState(null);

  return {
    pesquisa,
    setPesquisa,
    abrirCadastro: () => setModal({ tipo: "novo" }),
    propsDoCard: (produto) => ({
      aoEditar: () => setModal({ tipo: "editar", produto }),
      aoAdicionarQtd: () => setModal({ tipo: "adicionar", produto }),
    }),
    formularioAberto: modal?.tipo === "novo" || modal?.tipo === "editar",
    produtoEmEdicao: modal?.tipo === "editar" ? modal.produto : null,
    produtoParaAdicionar: modal?.tipo === "adicionar" ? modal.produto : null,
    fechar: () => setModal(null),
  };
}
