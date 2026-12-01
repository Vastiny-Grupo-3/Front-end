import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MENSAGENS_CONTA } from "../../utils/contas.js";
import { useLoginModel } from "./LoginModel.js";

const MENSAGENS = {
  email: MENSAGENS_CONTA.emailObrigatorio,
  senha: "Informe sua senha.",
  credenciais: "E-mail ou senha incorretos. Confira os dados e tente novamente.",
  conexao: "Não conseguimos entrar. Verifique sua conexão e tente novamente.",
  redefinida: "Senha redefinida. Entre com a nova senha.",
};

const FRASES = {
  entrar: () => "Organize seu estoque e visualize suas vendas.",
  email: () => "Informe o e-mail da conta. Enviaremos um código de confirmação.",
  codigo: (email) => `Enviamos um código de 6 dígitos para ${email}.`,
  senha: () => "Crie uma nova senha para esta conta.",
};

function gerarCodigo() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/**
 * ViewModel do TL18 Login: entrar e o fluxo "Esqueceu sua senha?" (e-mail → código → nova senha).
 * `focarCampo("email" | "senha" | "codigo" | "novaSenha")` leva o foco ao campo com problema.
 */
export function useLoginViewModel({ focarCampo }) {
  const { entrar, localizarConta, redefinirSenha, recuperacaoDisponivel } = useLoginModel();
  const navegar = useNavigate();
  const [etapa, setEtapa] = useState("entrar"); // "entrar" | "email" | "codigo" | "senha"
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [codigo, setCodigo] = useState("");
  const [codigoEnviado, setCodigoEnviado] = useState("");
  const [avisoCodigo, setAvisoCodigo] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [aviso, setAviso] = useState("");
  const [entrando, setEntrando] = useState(false);
  const [falhas, setFalhas] = useState(0);

  const limparErro = (campo) => {
    if (erros[campo]) setErros((atuais) => ({ ...atuais, [campo]: undefined }));
  };

  function limparRecuperacao() {
    setErros({});
    setErroGeral("");
    setSenha("");
    setCodigo("");
    setCodigoEnviado("");
    setAvisoCodigo("");
    setNovaSenha("");
    setConfirmacao("");
  }

  function abrirRecuperacao() {
    limparRecuperacao();
    setAviso("");
    setEtapa("email");
  }

  function voltarAoLogin(mensagem = "") {
    limparRecuperacao();
    setAviso(mensagem);
    setEtapa("entrar");
  }

  function enviarCodigo(emailConta) {
    setEmail(emailConta);
    setCodigo("");
    setCodigoEnviado(gerarCodigo());
    setAvisoCodigo("");
    setErros({});
    setEtapa("codigo");
  }

  function continuarRecuperacao(evento) {
    evento.preventDefault();
    const resultado = localizarConta(email);
    if (resultado.erro) {
      setErros({ email: resultado.erro });
      focarCampo("email");
      return;
    }
    enviarCodigo(resultado.email);
  }

  function confirmarCodigo(evento) {
    evento.preventDefault();
    const informado = codigo.trim();
    if (!informado) {
      setErros({ codigo: "Informe o código de confirmação." });
      focarCampo("codigo");
      return;
    }
    if (informado !== codigoEnviado) {
      setErros({ codigo: "O código não confere. Confira e tente novamente." });
      focarCampo("codigo");
      return;
    }
    setErros({});
    setAvisoCodigo("");
    setEtapa("senha");
  }

  function reenviarCodigo() {
    setCodigoEnviado(gerarCodigo());
    setCodigo("");
    setErros({});
    setAvisoCodigo("Enviamos um novo código para o e-mail informado.");
    focarCampo("codigo");
  }

  function salvarNovaSenha(evento) {
    evento.preventDefault();
    const resultado = redefinirSenha(email, novaSenha, confirmacao);
    if (resultado.erros) {
      setErros(resultado.erros);
      if (resultado.erros.email) setEtapa("email");
      else if (resultado.erros.senha) focarCampo("novaSenha");
      return;
    }
    voltarAoLogin(MENSAGENS.redefinida);
  }

  async function enviar(evento) {
    evento.preventDefault();
    if (entrando) return;

    const novosErros = {};
    if (!email.trim()) novosErros.email = MENSAGENS.email;
    if (!senha) novosErros.senha = MENSAGENS.senha;
    setErros(novosErros);
    setErroGeral("");
    setAviso("");

    if (novosErros.email) {
      focarCampo("email");
      return;
    }
    if (novosErros.senha) {
      focarCampo("senha");
      return;
    }

    setEntrando(true);
    let resultado;
    try {
      resultado = await entrar(email, senha);
    } catch {
      resultado = { ok: false, motivo: "conexao" };
    }

    if (resultado.ok) {
      navegar("/", { replace: true });
      return;
    }
    setEntrando(false);
    setErroGeral(resultado.motivo === "conexao" ? MENSAGENS.conexao : MENSAGENS.credenciais);
    setFalhas((atual) => atual + 1);
  }

  return {
    etapa,
    tituloDaPagina: etapa === "entrar" ? "Entrar" : "Redefinir senha",
    frase: FRASES[etapa](email),
    email,
    mudarEmail: (valor) => {
      setEmail(valor);
      limparErro("email");
    },
    senha,
    mudarSenha: (valor) => {
      setSenha(valor);
      limparErro("senha");
    },
    codigo,
    mudarCodigo: (valor) => {
      setCodigo(valor.replace(/\D/g, "").slice(0, 6));
      limparErro("codigo");
    },
    codigoEnviado,
    avisoCodigo,
    novaSenha,
    mudarNovaSenha: (valor) => {
      setNovaSenha(valor);
      limparErro("senha");
    },
    confirmacao,
    mudarConfirmacao: (valor) => {
      setConfirmacao(valor);
      limparErro("confirmacao");
    },
    erros,
    erroGeral,
    aviso,
    entrando,
    falhas,
    recuperacaoDisponivel,
    enviar,
    abrirRecuperacao,
    voltarAoLogin: () => voltarAoLogin(),
    continuarRecuperacao,
    confirmarCodigo,
    reenviarCodigo,
    voltarAoEmail: () => {
      setErros({});
      setAvisoCodigo("");
      setEtapa("email");
    },
    salvarNovaSenha,
    voltarAoCodigo: () => {
      setErros({});
      setEtapa("codigo");
    },
  };
}
