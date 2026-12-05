import { useRef } from "react";
import { SlidersHorizontal } from "lucide-react";
import Button from "../Button/Button.jsx";
import FilterModal from "../FilterModal/FilterModalView.jsx";
import FilterChips from "../FilterChips/FilterChips.jsx";
import ProductCard from "../ProductCard/ProductCard.jsx";
import EmptyState from "../EmptyState/EmptyState.jsx";
import { useProductBrowserViewModel } from "./ProductBrowserViewModel.js";
import "./ProductBrowser.css";

const CARDS_ESQUELETO = 6;

/**
 * Botão "Filtros" (TL17), etiquetas dos filtros ativos e grade de cards
 * (Catálogo, Entrada e Saída), com os estados carregando, vazio e erro.
 *
 * pesquisa: texto do campo de pesquisa do cabeçalho
 * variante: "catalogo" | "entrada" | "saida" (ProductCard)
 * propsDoCard(produto): props de ação do card (aoAdicionar, aoEditar…)
 * mostrarCarrinho / estaNoCarrinho: seção "Carrinho" do filtro (só Catálogo)
 * mostrarReposicao: opção "Precisam de reposição" (Entrada e Saída)
 * precoEmpresa: o catálogo mostra e filtra o preço de empresa (cliente PJ)
 * rotuloPreco: rótulo do valor no card ("Pessoa física" ou "Empresa / auto elétrica")
 */
export default function ProductBrowserView({
  pesquisa,
  variante,
  propsDoCard,
  mostrarCarrinho = false,
  estaNoCarrinho,
  mostrarReposicao = false,
  precoEmpresa = false,
  rotuloPreco,
}) {
  const vm = useProductBrowserViewModel({ pesquisa, estaNoCarrinho, precoEmpresa });
  const botaoFiltrosRef = useRef(null);

  function conteudo() {
    if (vm.status === "carregando") {
      return (
        <div className="produtos__grade" aria-busy="true">
          {Array.from({ length: CARDS_ESQUELETO }, (_, indice) => (
            <ProductCard key={indice} carregando />
          ))}
        </div>
      );
    }
    if (vm.status === "erro") {
      return (
        <EmptyState mensagem={vm.erroCarregar}>
          <Button variante="secundario" onClick={vm.recarregar}>
            Tentar novamente
          </Button>
        </EmptyState>
      );
    }
    if (vm.visiveis.length === 0) {
      return (
        <EmptyState mensagem={vm.mensagemVazio} />
      );
    }
    return (
      <ul className="produtos__grade">
        {vm.visiveis.map((produto) => (
          <li key={produto.id}>
            <ProductCard
              produto={produto}
              variante={variante}
              rotuloPreco={rotuloPreco}
              {...propsDoCard(produto)}
            />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <>
      <div className="produtos__filtros">
        <Button
          ref={botaoFiltrosRef}
          variante="secundario"
          icone={SlidersHorizontal}
          onClick={vm.abrirFiltros}
        >
          Filtros
        </Button>
        <FilterChips etiquetas={vm.etiquetas} aoRemover={vm.aplicarFiltros} focoAoEsvaziar={botaoFiltrosRef} />
      </div>

      {conteudo()}

      <FilterModal
        aberto={vm.filtrosAbertos}
        aoFechar={vm.fecharFiltros}
        filtros={vm.filtros}
        aoAplicar={vm.aplicarFiltros}
        categorias={vm.categorias}
        mostrarCarrinho={mostrarCarrinho}
        mostrarReposicao={mostrarReposicao}
      />
    </>
  );
}
