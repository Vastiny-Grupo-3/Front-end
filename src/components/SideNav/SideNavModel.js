import { useAuth } from "../../context/AuthContext.jsx";

/** Model do menu lateral: usuário da sessão e saída. */
export function useSideNavModel() {
  const { usuario, sair } = useAuth();
  return { usuario, sair };
}
