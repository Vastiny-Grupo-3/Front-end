import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext.jsx";
import { useConfiguracoesModel } from "./ConfiguracoesModel.js";

const VAZIO = { nome: "", email: "", senha: "", confirmacao: "" };
const ORDEM_CAMPOS = ["nome", "email", "senha", "confirmacao"];

/**
 * ViewModel do TL16 "Cadastrar nova conta". Todas as contas têm o mesmo acesso.
 * Ao cadastrar, o modal fecha e aparece o toast "Conta cadastrada com sucesso.".
 */
export function useCadastroContaViewModel({ aberto, aoFechar, focarCampo }) {
  const { cadastrarConta } = useConfiguracoesModel();
  const { mostrarToast } = useToast();
  const [valores, setValores] = useState(VAZIO);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    setValores(VAZIO);
    setErros({});
    setErroGeral("");
  }, [aberto]);

  function mudar(campo) {
    return (evento) => {
      setValores((atuais) => ({ ...atuais, [campo]: evento.target.value }));
      if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }));
    };
  }

  async function cadastrar(evento) {
    evento.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setErroGeral("");
    const resultado = await cadastrarConta(valores);
    setEnviando(false);
    if (resultado.erros || resultado.erroGeral) {
      setErros(resultado.erros ?? {});
      setErroGeral(resultado.erroGeral ?? "");
      const primeiro = ORDEM_CAMPOS.find((campo) => resultado.erros?.[campo]);
      if (primeiro) focarCampo(primeiro);
      return;
    }
    aoFechar();
    mostrarToast({ variante: "sucesso", mensagem: "Conta cadastrada com sucesso." });
  }

  return { valores, erros, erroGeral, enviando, mudar, cadastrar };
}
