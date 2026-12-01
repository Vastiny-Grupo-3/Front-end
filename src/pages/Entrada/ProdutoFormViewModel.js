import { useEffect, useState } from "react";
import { CAMPOS_FAIXA, MAXIMO_CODIGOS, calcularLucro, textoCriterios } from "../../utils/estoque.js";
import { MENSAGENS_IMAGEM, TIPOS_IMAGEM, validarImagem } from "../../utils/imagens.js";
import { formatarDecimal, lerDecimal } from "../../utils/formatadores.js";
import { useEntradaModel } from "./EntradaModel.js";

const VAZIO = {
  imagem: "",
  codigos: Array(MAXIMO_CODIGOS).fill(""),
  nome: "",
  categoriaId: "",
  valorCompra: "",
  precoConsumidor: "",
  precoEmpresa: "",
  quantidade: "",
};
const FAIXA_VAZIA = { bom: "", medio: "", ruim: "", critico: "" };
const ERRO_SALVAR = "Não conseguimos salvar. Verifique sua conexão e tente novamente.";
const CAMPOS_CODIGO = ["codigo", "codigo2", "codigo3", "codigo4"];

function paraNumero(texto) {
  const valor = lerDecimal(texto);
  return Number.isNaN(valor) ? null : valor;
}

/* Os campos da faixa trabalham com texto; a faixa guardada tem números. */
function faixaParaTextos(faixa) {
  if (!faixa) return FAIXA_VAZIA;
  return {
    bom: String(faixa.bom),
    medio: String(faixa.medio),
    ruim: String(faixa.ruim),
    critico: String(faixa.critico),
  };
}

/**
 * ViewModel do TL13 "Novo Produto" (sem `produto`) ou "Editar Produto".
 * Lucro = valor de venda − valor de compra, calculado e somente leitura.
 * Faixa de estoque: o produto usa a faixa da categoria ou tem a sua própria.
 * `focarCampo(campo)` leva o foco ao primeiro campo com problema
 * ("codigo"…"codigo4", "nome", "categoriaId", valores, "quantidade" ou "faixa:<chave>").
 */
export function useProdutoFormViewModel({ aberto, produto, aoFechar, focarCampo }) {
  const { categorias, cadastrarProduto, editarProduto, salvarImagem } = useEntradaModel();
  const editando = Boolean(produto);
  const [valores, setValores] = useState(VAZIO);
  const [faixaModo, setFaixaModo] = useState("categoria"); // "categoria" | "propria"
  const [faixa, setFaixa] = useState(FAIXA_VAZIA);
  const [errosFaixa, setErrosFaixa] = useState({});
  const [errosCodigos, setErrosCodigos] = useState([]);
  const [erroImagem, setErroImagem] = useState("");
  const [enviandoImagem, setEnviandoImagem] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [invalidos, setInvalidos] = useState([]);

  useEffect(() => {
    if (!aberto) return;
    setValores(
      produto
        ? {
            imagem: produto.imagem ?? "",
            codigos: Array.from({ length: MAXIMO_CODIGOS }, (_, indice) => produto.codigos[indice] ?? ""),
            nome: produto.nome,
            categoriaId: String(produto.categoriaId),
            valorCompra: formatarDecimal(produto.valorCompra),
            precoConsumidor: formatarDecimal(produto.precoConsumidor),
            precoEmpresa: formatarDecimal(produto.precoEmpresa),
            quantidade: String(produto.quantidade),
          }
        : VAZIO,
    );
    setFaixaModo(produto?.faixaPropria ? "propria" : "categoria");
    setFaixa(faixaParaTextos(produto?.faixaPropria));
    setErrosFaixa({});
    setErrosCodigos([]);
    setErroImagem("");
    setEnviandoImagem(false);
    setErro("");
    setInvalidos([]);
  }, [aberto, produto]);

  const faixaDaCategoria =
    categorias.find((categoria) => String(categoria.id) === valores.categoriaId)?.criterios ?? null;

  function escolherModo(modo) {
    setFaixaModo(modo);
    // Ao definir a faixa própria pela primeira vez, parte dos valores da categoria.
    if (modo === "propria" && Object.values(faixa).every((valor) => valor === "")) {
      setFaixa(faixaParaTextos(faixaDaCategoria));
    }
    setErrosFaixa({});
  }

  function mudarFaixa(chave, valor) {
    setFaixa((atual) => ({ ...atual, [chave]: valor }));
    setErrosFaixa((atual) => ({ ...atual, [chave]: undefined }));
  }

  function mudar(campo, filtro) {
    return (evento) => {
      const valor = filtro ? evento.target.value.replace(filtro, "") : evento.target.value;
      setValores((atuais) => ({ ...atuais, [campo]: valor }));
      setInvalidos((atuais) => atuais.filter((item) => item !== campo));
    };
  }

  function mudarCodigo(indice) {
    return (evento) => {
      const codigos = valores.codigos.map((atual, posicao) => (posicao === indice ? evento.target.value : atual));
      setValores((atuais) => ({ ...atuais, codigos }));
      setInvalidos((atuais) => atuais.filter((item) => item !== "codigo"));
      setErrosCodigos((atuais) => atuais.map((mensagem, posicao) => (posicao === indice ? "" : mensagem)));
    };
  }

  async function escolherImagem(evento) {
    const campo = evento.target;
    const arquivo = campo.files?.[0];
    if (!arquivo) return;
    const problema = validarImagem(arquivo);
    setErroImagem(problema ?? "");
    if (problema) {
      campo.value = "";
      return;
    }
    setEnviandoImagem(true);
    try {
      const url = await salvarImagem(arquivo);
      setValores((atuais) => ({ ...atuais, imagem: url }));
    } catch {
      setErroImagem(MENSAGENS_IMAGEM.envio);
      campo.value = "";
    } finally {
      setEnviandoImagem(false);
    }
  }

  const compra = paraNumero(valores.valorCompra);
  const consumidor = paraNumero(valores.precoConsumidor);
  const empresa = paraNumero(valores.precoEmpresa);
  const lucroConsumidor = compra != null && consumidor != null ? calcularLucro(consumidor, compra) : null;
  const lucroEmpresa = compra != null && empresa != null ? calcularLucro(empresa, compra) : null;

  async function confirmar(evento) {
    evento.preventDefault();
    if (enviandoImagem || salvando) return;
    const quantidade = valores.quantidade === "" ? null : Number(valores.quantidade);
    const entrada = {
      imagem: valores.imagem,
      codigos: valores.codigos,
      nome: valores.nome,
      categoriaId: valores.categoriaId ? Number(valores.categoriaId) : null,
      valorCompra: compra,
      precoEmpresa: empresa,
      precoConsumidor: consumidor,
      quantidade,
      faixaPropria: faixaModo === "propria" ? faixa : null,
    };
    setSalvando(true);
    let resultado;
    try {
      resultado = await (editando ? editarProduto(produto.id, entrada) : cadastrarProduto(entrada));
    } catch {
      setSalvando(false);
      setErro(ERRO_SALVAR);
      return;
    } finally {
      setSalvando(false);
    }
    if (!resultado.erro && !resultado.erros) {
      aoFechar();
      return;
    }

    const faltando = resultado.erro
      ? [
          !valores.codigos[0].trim() && "codigo",
          !valores.nome.trim() && "nome",
          entrada.categoriaId == null && "categoriaId",
          (compra == null || compra < 0) && "valorCompra",
          !editando && (quantidade == null || !Number.isInteger(quantidade)) && "quantidade",
          (consumidor == null || consumidor < 0) && "precoConsumidor",
          (empresa == null || empresa < 0) && "precoEmpresa",
        ].filter(Boolean)
      : [];
    setErro(resultado.erro ?? "");
    setInvalidos(faltando);
    setErrosFaixa(resultado.erros ?? {});
    setErrosCodigos(resultado.erros?.codigos ?? []);

    // O foco vai para o primeiro campo com problema, na ordem em que aparecem no formulário.
    const primeiroDaFaixa = CAMPOS_FAIXA.find(([chave]) => resultado.erros?.[chave])?.[0];
    const primeiroCodigo = (resultado.erros?.codigos ?? []).findIndex(Boolean);
    if (faltando[0]) focarCampo(faltando[0]);
    else if (primeiroCodigo >= 0) focarCampo(CAMPOS_CODIGO[primeiroCodigo]);
    else if (primeiroDaFaixa) focarCampo(`faixa:${primeiroDaFaixa}`);
  }

  return {
    editando,
    titulo: editando ? "Editar Produto" : "Novo Produto",
    textoConfirmar: editando ? "Editar" : "Cadastrar",
    valores,
    mudar,
    mudarCodigo,
    errosCodigos,
    invalido: (campo) => (invalidos.includes(campo) ? true : undefined),
    erro,
    ocupado: enviandoImagem || salvando,
    tiposImagem: TIPOS_IMAGEM.join(","),
    escolherImagem,
    enviandoImagem,
    erroImagem,
    opcoesCategoria: [
      { valor: "", rotulo: "—" },
      ...categorias.map((categoria) => ({ valor: String(categoria.id), rotulo: categoria.nome })),
    ],
    lucroConsumidor,
    lucroEmpresa,
    faixaModo,
    escolherModo,
    textoFaixaDaCategoria: faixaDaCategoria
      ? `Faixa da categoria: ${textoCriterios(faixaDaCategoria)}`
      : "Escolha a categoria para ver a faixa.",
    camposFaixa: CAMPOS_FAIXA,
    faixa,
    mudarFaixa,
    errosFaixa,
    confirmar,
  };
}
