import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell/AppShell.jsx";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRouteView.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import Login from "./pages/Login/LoginView.jsx";
import Inicio from "./pages/Inicio/InicioView.jsx";
import Catalogo from "./pages/Catalogo/CatalogoView.jsx";
import Carrinho from "./pages/Carrinho/CarrinhoView.jsx";
import Clientes from "./pages/Clientes/ClientesView.jsx";
import Historico from "./pages/Historico/HistoricoView.jsx";
import HistoricoAba from "./pages/Historico/HistoricoAbaView.jsx";
import Dashboard from "./pages/Dashboard/DashboardView.jsx";
import Entrada from "./pages/Entrada/EntradaView.jsx";
import Saida from "./pages/Saida/SaidaView.jsx";
import Configuracoes from "./pages/Configuracoes/ConfiguracoesView.jsx";

/* Com sessão aberta, o Login leva direto ao Início. */
function RotaLogin() {
  const { usuario } = useAuth();
  return usuario ? <Navigate to="/" replace /> : <Login />;
}

export default function App() {
  return (
    <>
      <a className="skip-link" href="#conteudo-principal">
        Pular para o conteúdo principal
      </a>
      <Routes>
        <Route path="/login" element={<RotaLogin />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route index element={<Inicio />} />
            <Route path="catalogo" element={<Catalogo />} />
            <Route path="carrinho" element={<Carrinho />} />
            <Route path="clientes" element={<Clientes />} />
            <Route path="historico" element={<Historico />}>
              <Route index element={<HistoricoAba key="vendas" id="vendas" />} />
              {["clientes", "entrada", "saida", "cadastro-produtos", "cadastro-clientes"].map((id) => (
                <Route key={id} path={id} element={<HistoricoAba key={id} id={id} />} />
              ))}
            </Route>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="entrada" element={<Entrada />} />
            <Route path="saida" element={<Saida />} />
            <Route path="configuracoes" element={<Configuracoes />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
