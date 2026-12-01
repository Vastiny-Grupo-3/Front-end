import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useConfiguracoesModel } from "./ConfiguracoesModel.js";

/*
 * Excluir a conta remove a conta e o acesso dela; os dados da empresa
 * (estoque, clientes e vendas) continuam. Por isso os textos não dizem
 * que os dados são removidos (decisão confirmada com a equipe).
 */

/** ViewModel do cartão "Ações da conta": "Sair da conta" e abertura do "Excluir conta". */
export function useAcoesContaViewModel() {
  const { sair } = useConfiguracoesModel();
  const navegar = useNavigate();
  const [excluindo, setExcluindo] = useState(false);

  function sairDaConta() {
    sair();
    navegar("/login", { replace: true });
  }

  return {
    sairDaConta,
    excluindo,
    abrirExclusao: () => setExcluindo(true),
    fecharExclusao: () => setExcluindo(false),
  };
}

/** ViewModel do TL20 "Excluir conta": confirmação com a senha atual (RF44). */
export function useExcluirContaViewModel({ aberto, focarSenha }) {
  const { excluirConta } = useConfiguracoesModel();
  const navegar = useNavigate();
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    setSenha("");
    setErro("");
  }, [aberto]);

  async function excluir(evento) {
    evento.preventDefault();
    if (excluindo) return;
    setExcluindo(true);
    const resultado = await excluirConta(senha);
    setExcluindo(false);
    if (resultado.erro) {
      setErro(resultado.erro);
      focarSenha();
      return;
    }
    navegar("/login", { replace: true });
  }

  return {
    senha,
    mudarSenha: (valor) => {
      setSenha(valor);
      setErro("");
    },
    erro,
    excluindo,
    excluir,
  };
}
