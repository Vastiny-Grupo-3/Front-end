import { useEffect, useState } from "react";
import {
  FILTROS_PADRAO,
  OPCOES_CARRINHO,
  OPCOES_ESTOQUE,
  OPCOES_ORDEM,
  validarFiltros,
} from "../../utils/filtros.js";
import { formatarDecimal, lerDecimal } from "../../utils/formatadores.js";

function precoParaTexto(valor) {
  return valor == null ? "" : formatarDecimal(valor);
}

function textoParaPreco(texto) {
  const valor = lerDecimal(texto);
  return Number.isNaN(valor) ? null : valor;
}

function quantidadeParaTexto(valor) {
  return valor == null ? "" : String(valor);
}

function textoParaQuantidade(texto) {
  return texto === "" ? null : Number(texto);
}

/**
 * ViewModel do TL17 Filtros: rascunho editado no modal, que só vale ao aplicar.
 * Não fala com o banco (recebe as categorias e devolve os filtros), por isso não tem Model.
 * `focarCampo("preco" | "quantidade")` leva o foco ao primeiro campo com erro.
 */
export function useFilterModalViewModel({ aberto, aoFechar, filtros, aoAplicar, mostrarReposicao, focarCampo }) {
  const [rascunho, setRascunho] = useState(filtros);
  const [textoMinimo, setTextoMinimo] = useState("");
  const [textoMaximo, setTextoMaximo] = useState("");
  const [textoQuantidadeMinima, setTextoQuantidadeMinima] = useState("");
  const [textoQuantidadeMaxima, setTextoQuantidadeMaxima] = useState("");
  const [erros, setErros] = useState({});

  // Ao abrir, o rascunho parte dos filtros aplicados.
  useEffect(() => {
    if (!aberto) return;
    setRascunho(filtros);
    setTextoMinimo(precoParaTexto(filtros.precoMinimo));
    setTextoMaximo(precoParaTexto(filtros.precoMaximo));
    setTextoQuantidadeMinima(quantidadeParaTexto(filtros.quantidadeMinima));
    setTextoQuantidadeMaxima(quantidadeParaTexto(filtros.quantidadeMaxima));
    setErros({});
  }, [aberto, filtros]);

  function alternarCategoria(categoriaId) {
    setRascunho((atual) => ({
      ...atual,
      categorias: atual.categorias.includes(categoriaId)
        ? atual.categorias.filter((id) => id !== categoriaId)
        : [...atual.categorias, categoriaId],
    }));
  }

  function aplicar() {
    const novos = {
      ...rascunho,
      precoMinimo: textoParaPreco(textoMinimo),
      precoMaximo: textoParaPreco(textoMaximo),
      quantidadeMinima: textoParaQuantidade(textoQuantidadeMinima),
      quantidadeMaxima: textoParaQuantidade(textoQuantidadeMaxima),
    };
    const encontrados = validarFiltros(novos);
    if (encontrados) {
      setErros(encontrados);
      // O foco vai para o primeiro campo com erro, na ordem em que aparecem no modal.
      focarCampo(encontrados.preco ? "preco" : "quantidade");
      return;
    }
    aoAplicar(novos);
    aoFechar();
  }

  function limpar() {
    aoAplicar(FILTROS_PADRAO);
    aoFechar();
  }

  const mudarTexto = (definir, filtro, erro) => (evento) => {
    definir(evento.target.value.replace(filtro, ""));
    setErros((atuais) => ({ ...atuais, [erro]: undefined }));
  };

  return {
    rascunho,
    alternarCategoria,
    escolher: (campo, valor) => setRascunho((atual) => ({ ...atual, [campo]: valor })),
    opcoesEstoque: mostrarReposicao ? OPCOES_ESTOQUE : OPCOES_ESTOQUE.filter((opcao) => opcao.valor !== "reposicao"),
    opcoesCarrinho: OPCOES_CARRINHO,
    opcoesOrdem: OPCOES_ORDEM,
    textoMinimo,
    textoMaximo,
    textoQuantidadeMinima,
    textoQuantidadeMaxima,
    mudarMinimo: mudarTexto(setTextoMinimo, /[^\d.,]/g, "preco"),
    mudarMaximo: mudarTexto(setTextoMaximo, /[^\d.,]/g, "preco"),
    mudarQuantidadeMinima: mudarTexto(setTextoQuantidadeMinima, /\D/g, "quantidade"),
    mudarQuantidadeMaxima: mudarTexto(setTextoQuantidadeMaxima, /\D/g, "quantidade"),
    erros,
    aplicar,
    limpar,
  };
}
