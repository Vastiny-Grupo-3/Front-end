import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MENSAGENS_CARRINHO } from "../../utils/carrinho.js";
import { useCarrinhoModel } from "./CarrinhoModel.js";

function normalizar(texto) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/** ViewModel do Carrinho (TL03): pesquisa, cliente, revisão, finalização e exclusão. */
export function useCarrinhoViewModel() {
  const navegar = useNavigate();
  const model = useCarrinhoModel();
  const { carrinhoAtual, itens, clientes } = model;
  const [pesquisa, setPesquisa] = useState("");
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [revisando, setRevisando] = useState(false);
  const [erro, setErro] = useState("");
  const [vendaFinalizada, setVendaFinalizada] = useState(null);
  // No modo API a finalização espera o servidor: evita um segundo clique enquanto isso.
  const finalizando = useRef(false);

  // A pesquisa do cabeçalho filtra os itens do carrinho pelo nome do produto.
  const termo = normalizar(pesquisa);
  const itensVisiveis = termo ? itens.filter((item) => normalizar(item.produto.nome).includes(termo)) : itens;

  function revisarPedido() {
    if (itens.length === 0) {
      setErro(MENSAGENS_CARRINHO.erroFinalizar);
      return;
    }
    setErro("");
    setRevisando(true);
  }

  function voltarDaRevisao() {
    setErro("");
    setRevisando(false);
  }

  async function finalizar() {
    if (finalizando.current) return;
    finalizando.current = true;
    const resultado = await model.finalizarCompra();
    finalizando.current = false;
    if (resultado.erro) {
      setErro(resultado.erro);
      return;
    }
    setErro("");
    setRevisando(false);
    setVendaFinalizada(resultado.venda);
  }

  function confirmarExclusao() {
    model.excluirCarrinho(carrinhoAtual.id);
    setConfirmandoExclusao(false);
    navegar("/catalogo");
  }

  function mudarCliente(valor) {
    model.definirCliente(valor ? Number(valor) : null);
  }

  const opcoesCliente = [
    { valor: "", rotulo: "Sem Cliente" },
    ...clientes.map((cliente) => ({ valor: cliente.id, rotulo: cliente.nome })),
  ];

  return {
    pesquisa,
    setPesquisa,
    carrinhoAtual,
    itens,
    itensVisiveis,
    resumo: model.resumo,
    clienteId: carrinhoAtual.clienteId ?? "",
    nomeCliente: clientes.find((cliente) => cliente.id === carrinhoAtual.clienteId)?.nome ?? "Sem Cliente",
    opcoesCliente,
    mudarCliente,
    erro,
    revisando,
    revisarPedido,
    voltarDaRevisao,
    finalizar,
    vendaFinalizada,
    confirmandoExclusao,
    pedirExclusao: () => setConfirmandoExclusao(true),
    cancelarExclusao: () => setConfirmandoExclusao(false),
    confirmarExclusao,
    irParaCatalogo: () => navegar("/catalogo"),
    irParaHistorico: () => navegar("/historico"),
  };
}
