import { useConfiguracoesModel } from "./ConfiguracoesModel.js";

/** ViewModel da preferência de daltonismo (formas e paleta em todo o sistema). */
export function useAcessibilidadeViewModel() {
  const { daltonismo, setDaltonismo } = useConfiguracoesModel();
  return { daltonismo, mudarDaltonismo: setDaltonismo };
}
