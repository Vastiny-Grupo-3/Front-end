import { useEffect, useState } from "react";
import { TIPOS_CLIENTE, TIPO_CLIENTE_PADRAO } from "../../utils/estoque.js";
import { useClientesModel } from "./ClientesModel.js";

const ERRO_SALVAR = "Não conseguimos salvar. Verifique sua conexão e tente novamente.";
const VAZIO = { nome: "", telefone: "", tipo: TIPO_CLIENTE_PADRAO, descricao: "" };
const OPCOES_TIPO = TIPOS_CLIENTE.map((tipo) => ({ valor: tipo.valor, rotulo: tipo.rotulo }));

/**
 * ViewModel do modal TL05 "Cadastrar Novo Cliente" / "Editar dados do cliente".
 * Nome e Telefone obrigatórios (RF12). `focarCampo(campo)` leva o foco ao primeiro campo inválido.
 */
export function useClienteFormViewModel({ aberto, cliente, aoFechar, focarCampo }) {
  const { cadastrarCliente, editarCliente } = useClientesModel();
  const [valores, setValores] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [enviando, setEnviando] = useState(false);
  const editando = Boolean(cliente);

  useEffect(() => {
    if (!aberto) return;
    setValores(
      cliente
        ? {
            nome: cliente.nome,
            telefone: cliente.telefone,
            tipo: cliente.tipo ?? TIPO_CLIENTE_PADRAO,
            descricao: cliente.descricao ?? "",
          }
        : VAZIO,
    );
    setErros({});
    setErroGeral("");
  }, [aberto, cliente]);

  function mudar(campo) {
    return (evento) => {
      setValores((atuais) => ({ ...atuais, [campo]: evento.target.value }));
      if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }));
    };
  }

  async function confirmar(evento) {
    evento.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setErroGeral("");
    let resultado;
    try {
      resultado = await (editando ? editarCliente(cliente.id, valores) : cadastrarCliente(valores));
    } catch {
      setEnviando(false);
      setErroGeral(ERRO_SALVAR);
      return;
    }
    setEnviando(false);
    if (resultado.erros) {
      setErros(resultado.erros);
      focarCampo(resultado.erros.nome ? "nome" : "telefone");
      return;
    }
    aoFechar();
  }

  return {
    titulo: editando ? "Editar dados do cliente" : "Cadastrar Novo Cliente",
    valores,
    erros,
    erroGeral,
    enviando,
    opcoesTipo: OPCOES_TIPO,
    mudar,
    confirmar,
  };
}
