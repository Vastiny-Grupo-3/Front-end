import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext.jsx";
import { MENSAGENS_CONTA } from "../../utils/contas.js";
import { useConfiguracoesModel } from "./ConfiguracoesModel.js";

const ORDEM_CAMPOS = ["nome", "email", "senhaAtual", "novaSenha"];

/** ViewModel do cartão "Dados da conta" (RF41). `focarCampo(campo)` leva o foco ao primeiro erro. */
export function useDadosContaViewModel({ focarCampo }) {
  const { usuario, atualizarConta } = useConfiguracoesModel();
  const { mostrarToast } = useToast();
  const [valores, setValores] = useState({ nome: "", email: "", senhaAtual: "", novaSenha: "" });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (usuario) setValores({ nome: usuario.nome, email: usuario.email, senhaAtual: "", novaSenha: "" });
  }, [usuario]);

  function mudar(campo) {
    return (evento) => {
      setValores((atuais) => ({ ...atuais, [campo]: evento.target.value }));
      if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }));
    };
  }

  async function salvar(evento) {
    evento.preventDefault();
    if (salvando) return;
    setSalvando(true);
    setErroGeral("");
    const resultado = await atualizarConta(valores);
    setSalvando(false);
    if (resultado.erros || resultado.erroGeral) {
      setErros(resultado.erros ?? {});
      setErroGeral(resultado.erroGeral ?? "");
      const primeiro = ORDEM_CAMPOS.find((campo) => resultado.erros?.[campo]);
      if (primeiro) focarCampo(primeiro);
      return;
    }
    setErros({});
    setValores((atuais) => ({ ...atuais, senhaAtual: "", novaSenha: "" }));
    mostrarToast({ variante: "sucesso", mensagem: "Alterações salvas." });
  }

  const temErros = Object.values(erros).some(Boolean);

  return {
    valores,
    erros,
    mensagemErro: temErros || erroGeral ? erroGeral || MENSAGENS_CONTA.erroSalvar : "",
    salvando,
    mudar,
    salvar,
  };
}
