import { useEffect, useState } from "react";
import { useToast } from "../../context/ToastContext.jsx";
import { CAMPOS_FAIXA, MENSAGENS_ESTOQUE, contarProdutosDaCategoria, textoCriterios } from "../../utils/estoque.js";
import { useConfiguracoesModel } from "./ConfiguracoesModel.js";

const CRITERIOS_VAZIOS = { bom: "", medio: "", ruim: "", critico: "" };
const ERRO_SALVAR = "Não conseguimos salvar. Verifique sua conexão e tente novamente.";
const ERRO_EXCLUIR = "Não conseguimos excluir. Verifique sua conexão e tente novamente.";

/** ViewModel do cartão "Categorias de produtos" (RF42): linhas, modais e exclusão. */
export function useCategoriasViewModel() {
  const { categorias, produtos, excluirCategoria } = useConfiguracoesModel();
  const { mostrarToast } = useToast();
  // modal: { tipo: "nova" | "editar" | "excluir", categoria? } | null
  const [modal, setModal] = useState(null);
  const [erroExclusao, setErroExclusao] = useState("");
  const [excluindo, setExcluindo] = useState(false);

  const fechar = () => {
    setModal(null);
    setErroExclusao("");
  };

  const associados = modal?.tipo === "excluir" ? contarProdutosDaCategoria({ produtos }, modal.categoria.id) : 0;

  async function confirmarExclusao() {
    setExcluindo(true);
    setErroExclusao("");
    let resultado;
    try {
      resultado = await excluirCategoria(modal.categoria.id);
    } catch {
      setExcluindo(false);
      setErroExclusao(ERRO_EXCLUIR);
      return;
    }
    setExcluindo(false);
    if (resultado.erro) {
      setErroExclusao(resultado.erro);
      return;
    }
    fechar();
    mostrarToast({ variante: "sucesso", mensagem: "Categoria excluída." });
  }

  return {
    linhas: categorias.map((categoria) => ({
      ...categoria,
      textoCriterios: textoCriterios(categoria.criterios),
      associados: contarProdutosDaCategoria({ produtos }, categoria.id),
    })),
    modal,
    abrirNova: () => setModal({ tipo: "nova" }),
    abrirEdicao: (categoria) => setModal({ tipo: "editar", categoria }),
    pedirExclusao: (categoria) => setModal({ tipo: "excluir", categoria }),
    fechar,
    associados,
    avisoAssociados: associados > 0 ? MENSAGENS_ESTOQUE.categoriaComProdutos(associados) : "",
    confirmarExclusao,
    excluindo,
    erroExclusao,
  };
}

/**
 * ViewModel de "Nova categoria" / "Editar categoria", com os mínimos de Bom, Médio, Ruim e Crítico.
 * `focarCampo(campo)` leva o foco ao primeiro campo com erro ("nome", "bom", "medio", "ruim", "critico").
 */
export function useCategoriaFormViewModel({ aberto, categoria, aoFechar, focarCampo }) {
  const { criarCategoria, editarCategoria } = useConfiguracoesModel();
  const { mostrarToast } = useToast();
  const [nome, setNome] = useState("");
  const [criterios, setCriterios] = useState(CRITERIOS_VAZIOS);
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    setErroGeral("");
    setNome(categoria?.nome ?? "");
    setCriterios(
      categoria?.criterios
        ? {
            bom: String(categoria.criterios.bom),
            medio: String(categoria.criterios.medio),
            ruim: String(categoria.criterios.ruim),
            critico: String(categoria.criterios.critico),
          }
        : CRITERIOS_VAZIOS,
    );
    setErros({});
  }, [aberto, categoria]);

  function alterarCriterio(chave, valor) {
    setCriterios((atual) => ({ ...atual, [chave]: valor }));
    setErros((atual) => ({ ...atual, [chave]: "" }));
  }

  async function salvar(evento) {
    evento.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setErroGeral("");
    const entrada = { nome, ...criterios };
    let resultado;
    try {
      resultado = await (categoria ? editarCategoria(categoria.id, entrada) : criarCategoria(entrada));
    } catch {
      setEnviando(false);
      setErroGeral(ERRO_SALVAR);
      return;
    }
    setEnviando(false);
    if (resultado.erros || resultado.erro) {
      const mapa = resultado.erros ?? { nome: resultado.erro };
      setErros(mapa);
      const primeiro = ["nome", "bom", "medio", "ruim", "critico"].find((chave) => mapa[chave]);
      if (primeiro) focarCampo(primeiro);
      return;
    }
    aoFechar();
    mostrarToast({ variante: "sucesso", mensagem: "Categoria salva." });
  }

  return {
    titulo: categoria ? "Editar categoria" : "Nova categoria",
    nome,
    mudarNome: (valor) => {
      setNome(valor);
      setErros((atual) => ({ ...atual, nome: "" }));
    },
    camposFaixa: CAMPOS_FAIXA,
    criterios,
    alterarCriterio,
    erros,
    erroGeral,
    enviando,
    salvar,
  };
}
