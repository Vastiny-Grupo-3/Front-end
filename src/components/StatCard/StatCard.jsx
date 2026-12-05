import { useId } from "react";
import "./StatCard.css";

/**
 * Indicador (KPI): rótulo acima do valor.
 * `dica` aparece ao passar o mouse ou ao focar o card.
 * estado: "padrao" | "carregando" | "vazio" | "erro"
 */
export default function StatCard({ rotulo, valor, dica, estado = "padrao", icone: Icone, className = "" }) {
  const idDica = useId();
  const mostraDica = Boolean(dica) && estado === "padrao";
  let conteudo = valor;
  if (estado === "vazio") conteudo = "—";
  if (estado === "erro") conteudo = "Indisponível";

  return (
    <dl
      className={`indicador indicador--${estado} ${mostraDica ? "indicador--com-dica" : ""} ${className}`.trim()}
      aria-busy={estado === "carregando" || undefined}
      aria-describedby={mostraDica ? idDica : undefined}
      tabIndex={mostraDica ? 0 : undefined}
    >
      <div className="indicador__topo">
        {Icone && (
          <span className="indicador__icone" aria-hidden="true">
            <Icone />
          </span>
        )}
        <dt className="indicador__rotulo">{rotulo}</dt>
      </div>
      <dd className="indicador__valor">
        {estado === "carregando" ? <span className="esqueleto indicador__esqueleto" /> : conteudo}
      </dd>
      {mostraDica && (
        <div id={idDica} className="indicador__dica" role="tooltip">
          {dica}
        </div>
      )}
    </dl>
  );
}
