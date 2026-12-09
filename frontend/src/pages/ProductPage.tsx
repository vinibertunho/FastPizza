import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { formatCategoryName, isPizza, money } from "../types";

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, borders, loading, addProduct, addThreeFlavorPizza, setError } = useStore();
  const product = products.find((item) => item.id === Number(id));
  const [variantId, setVariantId] = useState<number | null>(product?.variantes[0]?.id ?? null);
  const [borderId, setBorderId] = useState<number | null>(null);
  const [threeFlavors, setThreeFlavors] = useState(false);
  const [flavorIds, setFlavorIds] = useState<number[]>([]);
  const [note, setNote] = useState("");
  useEffect(() => {
    if (product && variantId === null) setVariantId(product.variantes[0]?.id ?? null);
  }, [product, variantId]);
  if (loading && !product) return <div className="loading">Carregando produto…</div>;
  if (!product) return <div className="empty-state"><strong>Produto não encontrado</strong><button className="primary-button" onClick={() => navigate("/cardapio")}>Voltar ao cardápio</button></div>;
  const selectedVariant = product.variantes.find((variant) => variant.id === variantId);
  function add() {
    try {
      if (threeFlavors) addThreeFlavorPizza(flavorIds, borderId, note);
      else if (variantId !== null) addProduct(product!, variantId, borderId, note);
      navigate("/cardapio");
    } catch (error) { setError((error as Error).message); }
  }
  return <section className="product-detail"><button className="back-link" onClick={() => navigate(-1)}>← Voltar</button><header className="product-title-panel product-title-detail"><span>{formatCategoryName(product.categoria.nome)}</span><h1>{product.nome}</h1><p>{product.descricao || product.ingredientes.join(", ")}</p></header><div className="section-block"><h2>Selecione o tamanho</h2><div className="choice-list">{product.variantes.map((variant) => <button className={`choice-row ${variantId === variant.id ? "selected" : ""}`} key={variant.id} onClick={() => { setVariantId(variant.id); setFlavorIds([]); }}><span>◈ &nbsp; {variant.nome}</span><strong>{money(variant.preco)}</strong></button>)}</div></div>{isPizza(product) && products.filter(isPizza).length >= 3 && <div className="section-block"><label className="three-flavor-toggle"><input type="checkbox" checked={threeFlavors} onChange={(event) => { setThreeFlavors(event.target.checked); setFlavorIds([]); }} /><span><strong>Montar pizza com três sabores</strong><small>Escolha três pizzas diferentes do mesmo tamanho.</small></span></label>{threeFlavors && <div className="flavor-picker">{products.filter(isPizza).map((candidate) => { const variant = candidate.variantes.find((entry) => entry.nome === selectedVariant?.nome); if (!variant) return null; const checked = flavorIds.includes(variant.id); return <label className="flavor-option" key={candidate.id}><input type="checkbox" checked={checked} disabled={!checked && flavorIds.length >= 3} onChange={(event) => setFlavorIds((current) => event.target.checked ? [...current, variant.id] : current.filter((item) => item !== variant.id))} /><span>{candidate.nome}</span><small>{money(variant.preco)}</small></label>; })}<p className="helper-text">{flavorIds.length}/3 sabores selecionados. O preço final será validado pelo servidor.</p></div>}</div>}{isPizza(product) && borders.length > 0 && <div className="section-block"><div className="section-title"><h2>Adicionar borda recheada?</h2><span className="optional">Opcional</span></div><div className="choice-list">{borders.map((border) => <label className="border-row" key={border.id}><input type="radio" name="border" checked={borderId === border.id} onChange={() => setBorderId(border.id)} /><span>{border.nome}</span><strong>+ {money(border.preco)}</strong></label>)}</div></div>}<div className="section-block"><label className="field-label" htmlFor="product-note">Observações</label><textarea id="product-note" value={note} maxLength={300} onChange={(event) => setNote(event.target.value)} placeholder="Ex.: tirar a cebola, bem passada…" /></div><button className="primary-button full-button" disabled={!variantId || (threeFlavors && flavorIds.length !== 3)} onClick={add}>Adicionar ao carrinho <span>→</span></button></section>;
}
