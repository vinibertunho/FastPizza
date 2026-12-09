import { useEffect } from "react";
import { useStore } from "../context/StoreContext";
import { money } from "../types";

export default function RodizioPage() {
  const { rodizio, error, loadRodizio } = useStore();
  useEffect(() => { if (!rodizio && !error) void loadRodizio(); }, [rodizio, error, loadRodizio]);
  if (!rodizio) return <section className="content-section rodizio-page"><p className="eyebrow red">EXPERIÊNCIA FAST PIZZA</p><h1>Rodízio</h1><div className="loading">{error || "Buscando informações do rodízio…"}</div></section>;
  return <section className="content-section rodizio-page"><p className="eyebrow red">EXPERIÊNCIA FAST PIZZA</p><h1>Rodízio</h1><div className="rodizio-card"><span className="rodizio-icon">🍕</span><h2>Rodízio Fast Pizza</h2><p>Confira os dias, horários e valores do nosso rodízio.</p><div className="rodizio-price"><small>Por adulto</small><strong>{money(rodizio.precoAdulto)}</strong></div><p><b>Funcionamento:</b> {rodizio.dias.join(", ")} · {rodizio.horarioInicio} às {rodizio.horarioFim}</p><p><b>Preço infantil:</b> {money(rodizio.precoCrianca)} ({rodizio.idadeMinima}–{rodizio.idadeMaxima} anos)</p></div><div className="notice static-notice">O rodízio não está disponível para pedido pelo site. Consulte a pizzaria sobre disponibilidade.</div><h2>Sabores do rodízio</h2><div className="flavor-columns"><div><h3>Sabores salgados</h3>{rodizio.saboresSalgados.map((flavor) => <span className="flavor-chip" key={flavor}>{flavor}</span>)}</div><div><h3>Sabores doces</h3>{rodizio.saboresDoces.map((flavor) => <span className="flavor-chip" key={flavor}>{flavor}</span>)}</div></div></section>;
}
