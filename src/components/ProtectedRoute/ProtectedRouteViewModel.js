import { useProtectedRouteModel } from "./ProtectedRouteModel.js";

/** ViewModel da rota protegida: só entra quem tem sessão. */
export function useProtectedRouteViewModel() {
  const { usuario } = useProtectedRouteModel();
  return { autenticado: Boolean(usuario) };
}
