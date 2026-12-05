import { Link } from "react-router-dom";
import {
  History,
  LayoutDashboard,
  LayoutGrid,
  PackageMinus,
  PackagePlus,
  Users,
} from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeaderView.jsx";
import { useInicioViewModel } from "./InicioViewModel.js";
import "./Inicio.css";

const ATALHOS = [
  {
    para: "/catalogo",
    titulo: "Catálogo",
    texto: "Montar uma venda com o preço do cliente.",
    icone: LayoutGrid,
    tom: "catalogo",
  },
  {
    para: "/entrada",
    titulo: "Entrada",
    texto: "Chegou mercadoria: soma no estoque.",
    icone: PackagePlus,
    tom: "entrada",
  },
  {
    para: "/saida",
    titulo: "Saída",
    texto: "Baixa fora de venda, com justificativa.",
    icone: PackageMinus,
    tom: "saida",
  },
  {
    para: "/clientes",
    titulo: "Clientes",
    texto: "Pessoa física ou empresa, cada um com seu preço.",
    icone: Users,
    tom: "clientes",
  },
  {
    para: "/historico",
    titulo: "Histórico",
    texto: "Vendas, entradas, saídas e alterações.",
    icone: History,
    tom: "historico",
  },
  {
    para: "/dashboard",
    titulo: "Dashboard",
    texto: "Lucro do período e a situação da prateleira.",
    icone: LayoutDashboard,
    tom: "dashboard",
  },
];

/** Página inicial depois do login: saudação e os caminhos do balcão. */
export default function InicioView() {
  const vm = useInicioViewModel();
  const nome = vm.nome ? `, ${vm.nome}` : "";

  return (
    <div className="inicio">
      <PageHeader titulo={`Bem-vindo${nome}`} subtitulo={`${vm.periodo}. O balcão da DMC está aberto.`} />

      <section className="inicio__portas" aria-labelledby="inicio-portas">
        <h2 id="inicio-portas" className="inicio__portas-titulo">
          Por onde começar
        </h2>
        <div className="inicio__atalhos">
          {ATALHOS.map((atalho) => {
            const Icone = atalho.icone;
            return (
              <Link key={atalho.para} className={`inicio__atalho inicio__atalho--${atalho.tom}`} to={atalho.para}>
                <span className="inicio__atalho-icone" aria-hidden="true">
                  <Icone />
                </span>
                <span className="inicio__atalho-texto">
                  <span className="inicio__atalho-titulo">{atalho.titulo}</span>
                  <span className="inicio__atalho-descricao">{atalho.texto}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
