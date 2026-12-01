import {
  AlertTriangle,
  BadgeDollarSign,
  Calendar,
  Filter,
  Package,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeaderView.jsx";
import Tabs from "../../components/Tabs/Tabs.jsx";
import Button from "../../components/Button/Button.jsx";
import StatCard from "../../components/StatCard/StatCard.jsx";
import DataTable from "../../components/DataTable/DataTable.jsx";
import StatusBadge from "../../components/StatusBadge/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState/EmptyState.jsx";
import ProductCell from "../../components/ProductCell/ProductCell.jsx";
import BarChart from "../../components/BarChart/BarChart.jsx";
import DonutChart from "../../components/DonutChart/DonutChart.jsx";
import PeriodoView from "./PeriodoView.jsx";
import CategoriaFiltroView from "./CategoriaFiltroView.jsx";
import EstoqueFiltroView from "./EstoqueFiltroView.jsx";
import { formatarMoeda } from "../../utils/formatadores.js";
import { useDashboardViewModel } from "./DashboardViewModel.js";
import "./Dashboard.css";

function Painel({ id, titulo, acao, children, className = "" }) {
  return (
    <section className={`dashboard__painel ${className}`.trim()} aria-labelledby={id}>
      <div className="dashboard__cabecalho-painel">
        <h2 id={id} className="dashboard__titulo-painel">
          {titulo}
        </h2>
        {acao}
      </div>
      {children}
    </section>
  );
}

/** Rola até o painel quando um filtro escolhido no gráfico muda a tabela dele. */
function mostrarPainel(id) {
  document.getElementById(id)?.closest("section")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

const colunasMaisVendidos = [
  { chave: "posicao", titulo: "#" },
  {
    chave: "produto",
    titulo: "Produto",
    renderizar: (linha) => <ProductCell nome={linha.nome} codigo={linha.codigo} imagem={linha.imagem} />,
  },
  { chave: "categoria", titulo: "Categoria", renderizar: (linha) => linha.categoriaNome },
  { chave: "quantidade", titulo: "Qtd. Vendidas" },
  { chave: "faturado", titulo: "Faturado", renderizar: (l) => formatarMoeda(l.faturado) },
  { chave: "lucro", titulo: "Lucro", renderizar: (l) => formatarMoeda(l.lucro) },
];

const colunasEstoque = [
  {
    chave: "nome",
    titulo: "Produto",
    ordenavel: true,
    renderizar: (linha) => <ProductCell nome={linha.nome} codigo={linha.codigo} imagem={linha.imagem} />,
  },
  {
    chave: "categoria",
    titulo: "Categoria",
    ordenavel: true,
    valorOrdenacao: (linha) => linha.categoriaNome,
    renderizar: (linha) => linha.categoriaNome,
  },
  { chave: "quantidade", titulo: "Estoque atual", ordenavel: true },
  {
    chave: "faixa",
    titulo: "Faixa de estoque",
    ordenavel: true,
    valorOrdenacao: (linha) => linha.faixa?.bom ?? -1,
    renderizar: (linha) =>
      linha.textoFaixa ? (
        <span className="dashboard__faixa">
          {linha.textoFaixa}
          <span className="dashboard__faixa-origem">
            {linha.faixaOrigem === "propria" ? "(própria)" : "(da categoria)"}
          </span>
        </span>
      ) : (
        "—"
      ),
  },
  {
    chave: "estado",
    titulo: "Estado",
    ordenavel: true,
    valorOrdenacao: (linha) => linha.gravidade,
    renderizar: (linha) => (linha.estado ? <StatusBadge estado={linha.estado} /> : "—"),
  },
];

/** TL12 Dashboard: indicadores, vendas por categoria e produto, e estoque. */
export default function DashboardView() {
  const vm = useDashboardViewModel();

  function conteudoVendas(conteudo, { vazio = vm.semVendas } = {}) {
    if (vm.carregando) return <span className="esqueleto dashboard__esqueleto" aria-hidden="true" />;
    if (vm.comErro) {
      return (
        <EmptyState mensagem={vm.erro}>
          <Button variante="secundario" onClick={vm.recarregarVendas}>
            Tentar novamente
          </Button>
        </EmptyState>
      );
    }
    if (vazio) return <EmptyState mensagem={vm.mensagemSemVendas} />;
    return conteudo;
  }

  return (
    <>
      <PageHeader
        titulo="Dashboard"
        subtitulo={vm.subtitulo}
        acao={
          vm.mostrarAcao ? (
          <div className="dashboard__acao">
            <p className="dashboard__filtros-ativos" aria-live="polite">
              {vm.aba === "vendas" ? (
                <>
                  <span>{vm.textoPeriodo}</span>
                  {!vm.todasCategorias && <span>Categoria: {vm.textoCategoriasVendas}</span>}
                </>
              ) : (
                <>
                  {!vm.todoEstoque && <span>Categoria: {vm.textoCategoriasEstoque}</span>}
                  {!vm.todosEstados && <span>Estado: {vm.textoEstados}</span>}
                </>
              )}
            </p>
            {vm.aba === "vendas" && (
              <Button variante="secundario" icone={Calendar} onClick={() => vm.abrirModal("periodo")}>
                Filtro Temporal
              </Button>
            )}
          </div>
          ) : null
        }
      />

      <Tabs className="dashboard__abas" rotulo="Dashboards" abas={vm.abas} abaAtiva={vm.aba} aoMudar={vm.setAba}>
        {vm.aba === "vendas" ? (
          <>
            <div className="dashboard__indicadores">
              <StatCard
                rotulo="Vendas no período"
                valor={vm.indicadores.vendas}
                icone={ShoppingBag}
                estado={vm.estadoIndicador}
              />
              <StatCard
                rotulo="Faturamento do período"
                valor={formatarMoeda(vm.indicadores.faturamento)}
                icone={BadgeDollarSign}
                estado={vm.estadoIndicador}
              />
              <StatCard
                rotulo="Lucro no período"
                valor={formatarMoeda(vm.indicadores.lucro)}
                icone={TrendingUp}
                estado={vm.estadoIndicador}
              />
              <StatCard
                rotulo="Preço médio das vendas"
                valor={vm.indicadores.precoMedio != null ? formatarMoeda(vm.indicadores.precoMedio) : null}
                icone={Receipt}
                estado={vm.estadoPrecoMedio}
              />
            </div>

            <div className="dashboard__linha">
              <Painel id="painel-categorias" titulo="Categorias mais vendidas">
                {conteudoVendas(
                  <BarChart
                    dados={vm.barras}
                    legendaTabela="Categorias mais vendidas"
                    selecionadas={vm.categoriasSelecionadasGrafico}
                    aoEscolher={(id) => {
                      vm.escolherCategoria(id);
                      mostrarPainel("painel-produtos");
                    }}
                  />,
                  { vazio: vm.semVendasNoPeriodo },
                )}
              </Painel>

              <Painel
                id="painel-produtos"
                titulo={vm.tituloProdutos}
                acao={
                  <Button
                    variante="icone"
                    icone={Filter}
                    aria-label="Filtrar por categoria"
                    onClick={() => vm.abrirModal("categoria")}
                  />
                }
              >
                {conteudoVendas(
                  <DataTable
                    className="dashboard__tabela"
                    legenda={vm.tituloProdutos}
                    colunas={colunasMaisVendidos}
                    linhas={vm.maisVendidos}
                    mensagemVazio={vm.mensagemVazioMaisVendidos}
                  />,
                  { vazio: vm.semVendasNoPeriodo },
                )}
              </Painel>
            </div>
          </>
        ) : (
          <>
            <div className="dashboard__indicadores dashboard__indicadores--tres">
              <StatCard
                rotulo="Produtos ativos"
                valor={vm.estoque.total}
                icone={Package}
                estado={vm.estadoIndicadorEstoque}
              />
              <StatCard
                rotulo="Precisam de reposição"
                valor={vm.estoqueResumo.reposicao}
                icone={AlertTriangle}
                estado={vm.estadoIndicadorEstoque}
              />
              <StatCard
                rotulo="Custo em estoque"
                valor={formatarMoeda(vm.estoqueResumo.custo)}
                icone={Wallet}
                estado={vm.estadoIndicadorEstoque}
              />
            </div>

            <div className="dashboard__linha">
              <Painel id="painel-niveis" className="dashboard__painel--centro" titulo="Níveis de Estoque Atual">
                {vm.carregandoEstoque ? (
                  <span className="esqueleto dashboard__esqueleto" aria-hidden="true" />
                ) : (
                  <DonutChart
                    niveis={vm.estoque.niveis}
                    total={vm.estoque.total}
                    legendaTabela="Níveis de Estoque Atual"
                    estadosSelecionados={vm.estadosSelecionadosGrafico}
                    aoEscolherEstado={(estado) => {
                      vm.escolherEstado(estado);
                      mostrarPainel("painel-estoque");
                    }}
                    aoEscolherTodos={() => {
                      vm.escolherTodosEstados();
                      mostrarPainel("painel-estoque");
                    }}
                  />
                )}
              </Painel>

              <Painel
                id="painel-estoque"
                titulo="Estoque"
                acao={
                  <Button
                    variante="icone"
                    icone={Filter}
                    aria-label="Filtrar estoque"
                    onClick={() => vm.abrirModal("estoque")}
                  />
                }
              >
                <DataTable
                  className="dashboard__tabela"
                  legenda="Estoque"
                  colunas={colunasEstoque}
                  linhas={vm.produtosEstoque}
                  estado={vm.estadoTabelaEstoque}
                  aoTentarNovamente={vm.recarregarEstoque}
                  mensagemVazio={vm.mensagemVazioEstoque}
                />
              </Painel>
            </div>
          </>
        )}
      </Tabs>

      <PeriodoView
        aberto={vm.modal === "periodo"}
        periodo={vm.periodo}
        aoConfirmar={vm.setPeriodo}
        aoFechar={vm.fecharModal}
      />
      <CategoriaFiltroView
        aberto={vm.modal === "categoria"}
        categorias={vm.categorias}
        selecionadas={vm.categoriaIds}
        aoMudar={vm.setCategoriaIds}
        aoFechar={vm.fecharModal}
      />
      <EstoqueFiltroView
        aberto={vm.modal === "estoque"}
        estados={vm.estados}
        categorias={vm.categorias}
        categoriasSelecionadas={vm.categoriaEstoqueIds}
        aoMudarCategorias={vm.setCategoriaEstoqueIds}
        estadosSelecionados={vm.estadoEstoque}
        aoMudarEstados={vm.setEstadoEstoque}
        aoFechar={vm.fecharModal}
      />
    </>
  );
}
