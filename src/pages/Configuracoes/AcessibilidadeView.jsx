import SectionCard from "./SectionCardView.jsx";
import { useAcessibilidadeViewModel } from "./AcessibilidadeViewModel.js";

/** Preferência de daltonismo: formas e paleta em todo o sistema. */
export default function AcessibilidadeView() {
  const vm = useAcessibilidadeViewModel();

  return (
    <SectionCard
      id="secao-acessibilidade"
      titulo="Acessibilidade"
      subtitulo="Ajustes de cor para quem tem daltonismo."
    >
      <label className="acessibilidade__opcao">
        <span className="acessibilidade__texto">
          <span className="acessibilidade__nome">Modo para daltonismo</span>
          <span className="acessibilidade__ajuda" id="ajuda-daltonismo">
            Gráficos e selos de estoque passam a usar formas, além da cor. O verde de confirmação vira azul.
            A escolha vale para todo o sistema neste navegador.
          </span>
        </span>
        <input
          type="checkbox"
          checked={vm.daltonismo}
          aria-describedby="ajuda-daltonismo"
          onChange={(evento) => vm.mudarDaltonismo(evento.target.checked)}
        />
      </label>
    </SectionCard>
  );
}
