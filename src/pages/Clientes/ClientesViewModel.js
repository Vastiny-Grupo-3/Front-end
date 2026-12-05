import { useState } from "react";
import { contarComprasDoCliente, rotuloDoTipoCliente } from "../../utils/estoque.js";
import { formatarId } from "../../utils/formatadores.js";
import { useClientesModel } from "./ClientesModel.js";

const VAZIO = "Nenhum cliente cadastrado. Use “Cadastrar Novo Cliente” para começar.";
const VAZIO_PESQUISA = "Nenhum cliente encontrado. Tente buscar por outro nome.";
const ERRO_EXCLUIR = "Não conseguimos excluir. Verifique sua conexão e tente novamente.";

function normalizar(texto) {
  return String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/** ViewModel de Clientes (TL04): linhas da tabela, pesquisa, modais e exclusão. */
export function useClientesViewModel() {
  const model = useClientesModel();
  const { clientes, cadastrosClientes, vendas, statusClientes } = model;
  // modal: { tipo: "cadastrar" | "editar" | "detalhes" | "excluir", cliente? } | null
  const [modal, setModal] = useState(null);
  const [erroExclusao, setErroExclusao] = useState("");
  const [excluindo, setExcluindo] = useState(false);
  const [pesquisa, setPesquisa] = useState("");

  function fechar() {
    setModal(null);
    setErroExclusao("");
  }

  async function confirmarExclusao() {
    setExcluindo(true);
    setErroExclusao("");
    try {
      await model.excluirCliente(modal.cliente.id);
    } catch {
      setExcluindo(false);
      setErroExclusao(ERRO_EXCLUIR);
      return;
    }
    setExcluindo(false);
    fechar();
  }

  function dataDeCadastro(cliente) {
    const cadastro = cadastrosClientes.find((item) => item.clienteId === cliente.id);
    return cliente.dataCadastro ?? cadastro?.dataCadastro ?? cadastro?.data ?? null;
  }

  const termo = normalizar(pesquisa);
  const linhas = clientes
    .map((cliente) => ({
      ...cliente,
      compras: contarComprasDoCliente({ vendas }, cliente.id),
      dataCadastro: dataDeCadastro(cliente),
    }))
    .filter((cliente) => {
      if (!termo) return true;
      return normalizar(
        `${formatarId(cliente.id)} ${cliente.id} ${cliente.nome} ${cliente.telefone} ${rotuloDoTipoCliente(cliente.tipo)}`,
      ).includes(termo);
    });

  return {
    pesquisa,
    setPesquisa,
    linhas,
    estadoTabela: statusClientes === "carregando" || statusClientes === "erro" ? statusClientes : "padrao",
    recarregar: model.recarregarClientes,
    mensagemVazio: termo ? VAZIO_PESQUISA : VAZIO,
    modal,
    abrirCadastro: () => setModal({ tipo: "cadastrar" }),
    abrirEdicao: (cliente) => setModal({ tipo: "editar", cliente }),
    abrirDetalhes: (cliente) => setModal({ tipo: "detalhes", cliente }),
    pedirExclusao: (cliente) => setModal({ tipo: "excluir", cliente }),
    fechar,
    confirmarExclusao,
    excluindo,
    erroExclusao,
  };
}
