import { useAuth } from "../../context/AuthContext.jsx";

function periodoDoDia(data = new Date()) {
  const hora = data.getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

/** Início: saudação e as portas do sistema. */
export function useInicioViewModel() {
  const { usuario } = useAuth();

  return {
    nome: usuario?.nome ?? "",
    periodo: periodoDoDia(),
  };
}
