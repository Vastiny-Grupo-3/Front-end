import { Navigate, Outlet } from "react-router-dom";
import { useProtectedRouteViewModel } from "./ProtectedRouteViewModel.js";

/** Sem sessão, redireciona para o Login. */
export default function ProtectedRouteView() {
  const vm = useProtectedRouteViewModel();
  if (!vm.autenticado) return <Navigate to="/login" replace />;
  return <Outlet />;
}
