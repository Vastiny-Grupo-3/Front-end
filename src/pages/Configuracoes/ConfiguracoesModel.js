import { useAuth } from "../../context/AuthContext.jsx";
import { useStock } from "../../context/StockContext.jsx";
import { useAcessibilidade } from "../../context/AcessibilidadeContext.jsx";

/**
 * Model das Configurações: conta logada e contas (API ou mocks), categorias e produtos,
 * e a preferência de daltonismo guardada no navegador.
 */
export function useConfiguracoesModel() {
  const { usuario, atualizarConta, cadastrarConta, excluirConta, sair } = useAuth();
  const { categorias, produtos, criarCategoria, editarCategoria, excluirCategoria } = useStock();
  const { daltonismo, setDaltonismo } = useAcessibilidade();
  return {
    usuario,
    atualizarConta,
    cadastrarConta,
    excluirConta,
    sair,
    categorias,
    produtos,
    criarCategoria,
    editarCategoria,
    excluirCategoria,
    daltonismo,
    setDaltonismo,
  };
}
