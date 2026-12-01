import { useNavigate } from "react-router-dom";
import { useSideNavModel } from "./SideNavModel.js";

function inicialDe(nome) {
  const letra = nome?.trim()?.[0];
  return letra ? letra.toLocaleUpperCase("pt-BR") : "?";
}

/** ViewModel do menu lateral: saudação com a inicial do usuário e "Sair". */
export function useSideNavViewModel() {
  const { usuario, sair } = useSideNavModel();
  const navegar = useNavigate();

  function encerrarSessao() {
    sair();
    navegar("/login", { replace: true });
  }

  return { nome: usuario?.nome, inicial: inicialDe(usuario?.nome), encerrarSessao };
}
