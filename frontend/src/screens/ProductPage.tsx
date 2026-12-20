"use client";

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "../lib/navigation";
import { useStore } from "../context/StoreContext";
import { additionPrice, borderPrice, formatCategoryName, formatPizzaSize, isPizza, money, type AdditionSelection, type Product } from "../types";
import { excludesThreeFlavors } from "../../../shared/pizzaRules";

export default function ProductPage({ initialProduct = null }: { initialProduct?: Product | null }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products: loadedProducts, borders, additions, loading, catalogError, reloadCatalog, addProduct, addMultiFlavorPizza, setError } = useStore();
  const products = loadedProducts.length ? loadedProducts : initialProduct ? [initialProduct] : [];
  const product = products.find((item) => item.id === Number(id));
  const [variantId, setVariantId] = useState<number | null>(product?.variantes[0]?.id ?? null);
  const [borderId, setBorderId] = useState<number | null>(null);
  const [mixedBorder, setMixedBorder] = useState(false);
  const [secondaryBorderId, setSecondaryBorderId] = useState<number | null>(null);
  const [flavorCount, setFlavorCount] = useState<1 | 2 | 3>(1);
  const [flavorIds, setFlavorIds] = useState<number[]>([]);
  const [note, setNote] = useState("");
  const [extras, setExtras] = useState<AdditionSelection[]>([]);

  useEffect(() => {
    setVariantId(product?.variantes[0]?.id ?? null);
    setBorderId(null);
    setMixedBorder(false);
    setSecondaryBorderId(null);
    setFlavorCount(1);
    setFlavorIds([]);
    setNote("");
    setExtras([]);
  }, [product?.id]);

  if (loading && !product) return <div className="loading">Carregando produto…</div>;
  if (!product && catalogError) return <div className="empty-state" role="alert"><strong>Não foi possível carregar o produto</strong><p>{catalogError}</p><button className="primary-button" onClick={() => void reloadCatalog()}>Tentar novamente</button></div>;
  if (!product) return <div className="empty-state"><strong>Produto não encontrado</strong><button className="primary-button" onClick={() => navigate("/cardapio")}>Voltar ao cardápio</button></div>;

  const selectedVariant = product.variantes.find((variant) => variant.id === variantId);
  const brotoSelected = selectedVariant?.nome.trim().toLocaleUpperCase("pt-BR") === "BROTO";
  const restrictedBase = excludesThreeFlavors(product);
  const remainingFlavors = Math.max(0, flavorCount - flavorIds.length);

  function selectFlavorCount(count: 1 | 2 | 3) {
    const firstFlavorId = variantId ?? product!.variantes[0]?.id ?? null;
    if (variantId === null && firstFlavorId !== null) setVariantId(firstFlavorId);
    setFlavorCount(count);
    setFlavorIds(count === 1 || firstFlavorId === null ? [] : [firstFlavorId]);
  }

  function add() {
    try {
      if (flavorCount > 1) addMultiFlavorPizza(flavorIds, borderId, note, mixedBorder ? secondaryBorderId : null, extras);
      else if (variantId !== null) addProduct(product!, variantId, borderId, note, mixedBorder ? secondaryBorderId : null, extras);
      navigate("/carrinho");
    } catch (error) {
      setError((error as Error).message);
    }
  }

  return <section className="product-detail">
    <button className="back-link" onClick={() => navigate(-1)}>← Voltar</button>
    <header className="product-title-panel product-title-detail">
      <span>{formatCategoryName(product.categoria.nome)}</span>
      <h1>{product.nome}</h1>
      <p>{product.descricao || product.ingredientes.join(", ")}</p>
    </header>

    <div className="section-block">
      <h2>Selecione o tamanho</h2>
      <div className="choice-list">
        {product.variantes.map((variant) => <button className={`choice-row ${variantId === variant.id ? "selected" : ""}`} key={variant.id} type="button" onClick={() => { setVariantId(variant.id); setFlavorCount(1); setFlavorIds([]); }}>
          <span>◈ &nbsp; {isPizza(product) ? formatPizzaSize(variant.nome) : variant.nome}</span><strong>{money(variant.preco)}</strong>
        </button>)}
      </div>
    </div>

    {isPizza(product) && products.filter(isPizza).length >= 2 && <div className="section-block flavor-config">
      <div className="flavor-config-heading"><span className="flavor-step">01</span><div><h2>Quantos sabores?</h2><p>Monte sua pizza do seu jeito.</p></div></div>
      <div className="flavor-count-options" role="group" aria-label="Quantidade de sabores">
        {([1, 2, 3] as const).map((count) => <button type="button" key={count} className={flavorCount === count ? "active" : ""} aria-pressed={flavorCount === count} disabled={count === 3 && (brotoSelected || restrictedBase)} onClick={() => selectFlavorCount(count)}>
          <strong>{count}</strong><span>{count === 1 ? "sabor" : "sabores"}</span>{count === 2 && <small>Mais escolhido</small>}
        </button>)}
      </div>
      {brotoSelected && <p className="broto-flavor-note">No tamanho broto, você pode escolher até dois sabores.</p>}
      {!brotoSelected && restrictedBase && <p className="broto-flavor-note">Este sabor aceita até dois sabores na mesma pizza.</p>}

      {flavorCount > 1 && <div className="flavor-picker">
        <div className="flavor-picker-heading"><strong>{remainingFlavors ? `Escolha mais ${remainingFlavors} ${remainingFlavors === 1 ? "sabor" : "sabores"}` : "Sabores completos"}</strong><span>{flavorIds.length} de {flavorCount}</span></div>
        {selectedVariant && <div className="flavor-base-selected"><span>Seu primeiro sabor</span><strong>{product.nome}</strong><small>{formatPizzaSize(selectedVariant.nome)} · {money(selectedVariant.preco)}</small></div>}
        {products.filter((candidate) => isPizza(candidate) && candidate.id !== product.id).map((candidate) => {
          const variant = candidate.variantes.find((entry) => entry.nome === selectedVariant?.nome);
          if (!variant) return null;
          const checked = flavorIds.includes(variant.id);
          const restricted = flavorCount === 3 && excludesThreeFlavors(candidate);
          return <label className={`flavor-option ${checked ? "selected" : ""}`} key={candidate.id}>
            <input type="checkbox" checked={checked} disabled={restricted || (!checked && flavorIds.length >= flavorCount)} onChange={(event) => setFlavorIds((current) => event.target.checked ? [...current, variant.id] : current.filter((item) => item !== variant.id))} />
            <span>{candidate.nome}</span><small>{restricted ? "Até 2 sabores" : money(variant.preco)}</small>
          </label>;
        })}
        <p className="helper-text"><span>{remainingFlavors === 0 ? "Pronto para adicionar." : `Selecione mais ${remainingFlavors} sabor${remainingFlavors === 1 ? "" : "es"}.`}</span> O valor final é a média dos preços escolhidos.</p>
      </div>}
    </div>}

    {isPizza(product) && borders.length > 0 && <div className="section-block">
      <div className="section-title"><h2>Adicionar borda recheada?</h2><span className="optional">Opcional</span></div>
      <div className="flavor-count-options" role="group" aria-label="Tipo de borda">
        <button type="button" className={!borderId && !mixedBorder ? "active" : ""} onClick={() => { setMixedBorder(false); setBorderId(null); setSecondaryBorderId(null); }}>Sem borda</button>
        <button type="button" className={!mixedBorder && !!borderId ? "active" : ""} onClick={() => { setMixedBorder(false); setSecondaryBorderId(null); setBorderId(borderId ?? borders[0]?.id ?? null); }}>Uma borda</button>
        {borders.length >= 2 && <button type="button" className={mixedBorder ? "active" : ""} onClick={() => { setMixedBorder(true); setSecondaryBorderId(null); }}>Borda mista</button>}
      </div>
      {(mixedBorder || borderId !== null) && <div className="choice-list">{borders.map((border) => <label className="border-row" key={border.id}><input type="radio" name="border" checked={borderId === border.id} onChange={() => { setBorderId(border.id); if (secondaryBorderId === border.id) setSecondaryBorderId(null); }} /><span>{border.nome}</span><strong>+ {money(border.preco)}</strong></label>)}</div>}
      {mixedBorder && borderId !== null && <div className="flavor-picker"><strong>Escolha a segunda borda</strong>
        <div className="choice-list">{borders.filter((border) => border.id !== borderId).map((border) => <label className="border-row" key={border.id}><input type="radio" name="secondaryBorder" checked={secondaryBorderId === border.id} onChange={() => setSecondaryBorderId(border.id)} /><span>{border.nome}</span></label>)}</div>
        <p className="helper-text">A borda mista custa a média das duas bordas.{secondaryBorderId !== null && <> Adicional por pizza: <strong>{money(borderPrice(borders, borderId, secondaryBorderId))}</strong>.</>}</p>
      </div>}
    </div>}

    {isPizza(product) && additions.length > 0 && <div className="section-block">
      <details className="flavor-picker"><summary><strong>Adicionais na pizza</strong> · opcional</summary>
        <p className="helper-text">Escolha meia pizza ou a pizza inteira para cada adicional.</p>
        <div className="choice-list">{additions.map(addition => {
          const selection = extras.find(e => e.adicionalId === addition.id);
          return <label className="border-row" key={addition.id}><span>{addition.nome}</span>
            <select value={selection?.cobertura ?? ""} onChange={event => {
              const value = event.target.value as AdditionSelection["cobertura"] | "";
              setExtras(current => [...current.filter(e => e.adicionalId !== addition.id), ...(value ? [{ adicionalId: addition.id, cobertura: value }] : [])]);
            }}>
              <option value="">Sem adicional</option>
              <option value="MEIA">Meia · {money(addition.precoMeia)}</option>
              <option value="INTEIRA">Inteira · {money(addition.precoInteira)}</option>
            </select>
          </label>;
        })}</div>
      </details>
      {extras.length > 0 && <p className="helper-text">Adicionais por pizza: <strong>+ {money(additionPrice(additions, extras))}</strong></p>}
    </div>}
    <div className="section-block"><label className="field-label" htmlFor="product-note">Observações e personalizações</label><textarea id="product-note" value={note} maxLength={300} onChange={(event) => setNote(event.target.value)} placeholder="Ex.: sem cebola, sem tomate…" /><small className="customization-hint">As instruções aparecem destacadas na comanda. Para adicionais pagos, use a seleção acima.</small></div>
    <button className="primary-button full-button" type="button" disabled={!variantId || (mixedBorder && (!borderId || !secondaryBorderId)) || (flavorCount > 1 && flavorIds.length !== flavorCount)} onClick={add}>Adicionar ao carrinho <span>→</span></button>
  </section>;
}
