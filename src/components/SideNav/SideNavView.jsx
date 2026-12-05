import { useId } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  History,
  House,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  PackageMinus,
  PackagePlus,
  Settings,
  Users,
} from "lucide-react";
import { useSideNavViewModel } from "./SideNavViewModel.js";
import "./SideNav.css";

/* Em TL02 e TL03 (fluxo de venda) o item ativo é "Catálogo". */
const ITENS_TOPO = [
  {
    rotulo: "Início",
    para: "/",
    icone: House,
    ativo: (caminho) => caminho === "/",
  },
  {
    rotulo: "Catálogo",
    para: "/catalogo",
    icone: LayoutGrid,
    ativo: (caminho) => caminho.startsWith("/catalogo") || caminho.startsWith("/carrinho"),
  },
  { rotulo: "Clientes", para: "/clientes", icone: Users, ativo: (caminho) => caminho.startsWith("/clientes") },
  {
    rotulo: "Histórico",
    para: "/historico",
    icone: History,
    ativo: (caminho) => caminho.startsWith("/historico"),
  },
];

const ITENS_OPERACOES = [
  {
    rotulo: "Entrada",
    dica: "Adiciona ao estoque",
    tom: "entrada",
    para: "/entrada",
    icone: PackagePlus,
    ativo: (caminho) => caminho.startsWith("/entrada"),
  },
  {
    rotulo: "Saída",
    dica: "Retira do estoque",
    tom: "saida",
    para: "/saida",
    icone: PackageMinus,
    ativo: (caminho) => caminho.startsWith("/saida"),
  },
];

const ITENS_BASE = [
  {
    rotulo: "Dashboard",
    para: "/dashboard",
    icone: LayoutDashboard,
    ativo: (caminho) => caminho.startsWith("/dashboard"),
  },
  {
    rotulo: "Configurações",
    para: "/configuracoes",
    icone: Settings,
    ativo: (caminho) => caminho.startsWith("/configuracoes"),
  },
];

function Item({ item, caminho, aoNavegar }) {
  const ativo = item.ativo(caminho);
  const Icone = item.icone;
  return (
    <li>
      <Link
        to={item.para}
        className={item.tom ? `menu__item menu__item--${item.tom}` : "menu__item"}
        aria-current={ativo ? "page" : undefined}
        onClick={aoNavegar}
      >
        <Icone className="menu__icone" aria-hidden="true" focusable="false" />
        <span className="menu__rotulo">
          {item.rotulo}
          {item.dica && <span className="menu__dica">{item.dica}</span>}
        </span>
      </Link>
    </li>
  );
}

/** Navegação lateral: saudação, itens, grupo "Operações" e "Sair" no rodapé. */
export default function SideNavView({ id, aoNavegar }) {
  const vm = useSideNavViewModel();
  const { pathname } = useLocation();
  const idOperacoes = `menu-operacoes-${useId()}`;

  return (
    <nav id={id} className="menu" aria-label="Menu principal">
      <div className="menu__topo">
        <img className="menu__logo" src="/logo-dmc.png" alt="DMC Eletropeças" />
      </div>

      <div className="menu__usuario">
        <span className="menu__avatar" aria-hidden="true">
          {vm.inicial}
        </span>
        <div className="menu__saudacao">
          <p className="menu__nome">{vm.nome}</p>
        </div>
      </div>

      <ul className="menu__lista">
        {ITENS_TOPO.map((item) => (
          <Item key={item.para} item={item} caminho={pathname} aoNavegar={aoNavegar} />
        ))}
        <li className="menu__grupo">
          <span id={idOperacoes} className="menu__grupo-rotulo">
            Operações
          </span>
          <ul className="menu__lista menu__lista--grupo" aria-labelledby={idOperacoes}>
            {ITENS_OPERACOES.map((item) => (
              <Item key={item.para} item={item} caminho={pathname} aoNavegar={aoNavegar} />
            ))}
          </ul>
        </li>
        {ITENS_BASE.map((item) => (
          <Item key={item.para} item={item} caminho={pathname} aoNavegar={aoNavegar} />
        ))}
      </ul>

      <div className="menu__rodape">
        <button type="button" className="menu__item menu__sair" onClick={vm.encerrarSessao}>
          <LogOut className="menu__icone" aria-hidden="true" focusable="false" />
          <span className="menu__rotulo">Sair</span>
        </button>
      </div>
    </nav>
  );
}
