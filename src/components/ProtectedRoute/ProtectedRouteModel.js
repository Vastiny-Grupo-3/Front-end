import { useAuth } from "../../context/AuthContext.jsx";

/** Model da rota protegida: usuário da sessão. */
export function useProtectedRouteModel() {
  const { usuario } = useAuth();
  return { usuario };
}
