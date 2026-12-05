import { useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import { resumirVendasPorCliente } from "../../utils/estoque.js";
import { useHistoricoModel } from "./HistoricoModel.js";
import { ABAS_HISTORICO, pesquisarNaAba } from "./HistoricoViewModel.js";

/** Linha do Histórico de Clientes para abrir o detalhe, mesmo sem compras. */
function linhaDoCliente(dados, clienteId) {
  const cliente = dados.clientes.find((atual) => atual.id === clienteId);
  const existente = resumirVendasPorCliente(dados).find((linha) => linha.clienteId === clienteId);
  if (existente) return { ...existente, id: existente.clienteId, tipoCliente: cliente?.tipo ?? "pessoa-fisica" };
  if (!cliente) return null;
  return {
    id: cliente.id,
    clienteId: cliente.id,
    nome: cliente.nome,
    tipoCliente: cliente.tipo,
    quantidadeVendas: 0,
    valorTotal: 0,
    lucroTotal: 0,
    vendas: [],
  };
}

/** ViewModel de uma aba do Histórico: linhas da aba filtradas pela pesquisa do cabeçalho. */
export function useHistoricoAbaViewModel({ id }) {
  const dados = useHistoricoModel();
  const { pesquisa, clienteId } = useOutletContext();
  const aba = ABAS_HISTORICO.find((item) => item.id === id);
  const linhas = pesquisarNaAba(aba, aba.linhas(dados), pesquisa);
  const linhaInicial = useMemo(() => {
    if (aba.id !== "clientes" || clienteId == null) return null;
    return linhaDoCliente(dados, clienteId);
  }, [aba.id, clienteId, dados]);

  return {
    aba,
    linhas,
    estado: dados.status === "carregando" || dados.status === "erro" ? dados.status : "padrao",
    recarregar: dados.recarregar,
    linhaInicial,
  };
}
