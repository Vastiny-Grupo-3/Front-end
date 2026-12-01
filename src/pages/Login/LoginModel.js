import { useAuth } from "../../context/AuthContext.jsx";

/** Model do Login: entrar e recuperar a senha pelas contas (API ou mocks). */
export function useLoginModel() {
  const { entrar, localizarConta, redefinirSenha, recuperacaoDisponivel } = useAuth();
  return { entrar, localizarConta, redefinirSenha, recuperacaoDisponivel };
}
