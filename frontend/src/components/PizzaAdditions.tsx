"use client";

import { useMemo, useState } from "react";
import { additionPrice, money, type Addition, type AdditionSelection } from "../types";
import Icon from "./Icon";

type Props = {
  additions: Addition[];
  selections: AdditionSelection[];
  onChange: (selections: AdditionSelection[]) => void;
};

const searchable = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export default function PizzaAdditions({ additions, selections, onChange }: Props) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(false);
  const filtered = useMemo(() => additions.filter(a => searchable(a.nome).includes(searchable(query))), [additions, query]);
  const visible = expanded || query.trim() ? filtered : filtered.filter((a, index) => index < 6 || selections.some(s => s.adicionalId === a.id));

  function choose(id: number, cobertura: AdditionSelection["cobertura"]) {
    const existing = selections.find(s => s.adicionalId === id);
    onChange([...selections.filter(s => s.adicionalId !== id), ...(existing?.cobertura === cobertura ? [] : [{ adicionalId: id, cobertura }])]);
  }

  return <section className="pizza-additions" aria-labelledby="pizza-additions-title">
    <div className="additions-heading">
      <span className="additions-icon"><Icon name="sparkles" /></span>
      <div><p>PERSONALIZE SUA PIZZA</p><h2 id="pizza-additions-title">Adicionais na pizza</h2></div>
      <span className="additions-optional">Opcional</span>
    </div>
    <p className="additions-description">Escolha os ingredientes extras e a cobertura de cada um.</p>
    <label className="additions-search"><Icon name="search" />
      <input type="search" aria-label="Buscar adicional" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar adicional" />
    </label>
    <div className="additions-grid">
      {visible.map(addition => {
        const selected = selections.find(s => s.adicionalId === addition.id);
        return <article className={`addition-card ${selected ? "is-selected" : ""}`} key={addition.id}>
          <div className="addition-name"><strong>{addition.nome}</strong>{selected && <span>Selecionado</span>}</div>
          <div className="addition-options" role="group" aria-label={`Cobertura de ${addition.nome}`}>
            {(["MEIA", "INTEIRA"] as const).map(cobertura => <button type="button" key={cobertura}
              aria-pressed={selected?.cobertura === cobertura} onClick={() => choose(addition.id, cobertura)}>
              <span>{cobertura === "MEIA" ? "Meia" : "Inteira"}</span>
              <strong>{money(cobertura === "MEIA" ? addition.precoMeia : addition.precoInteira)}</strong>
            </button>)}
          </div>
        </article>;
      })}
    </div>
    {filtered.length === 0 && <p className="additions-empty">Nenhum adicional encontrado.</p>}
    {!query.trim() && additions.length > 6 && <button type="button" className="additions-expand" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
      {expanded ? "Mostrar menos" : `Ver todos os ${additions.length} adicionais`} <span aria-hidden="true">{expanded ? "−" : "+"}</span>
    </button>}
    {selections.length > 0 && <div className="additions-total" aria-live="polite">
      <span>{selections.length} {selections.length === 1 ? "adicional selecionado" : "adicionais selecionados"}</span>
      <strong>+ {money(additionPrice(additions, selections))} por pizza</strong>
    </div>}
  </section>;
}
