import { useNavigate } from "../lib/navigation";
import { useStore } from "../context/StoreContext";
import { additionPrice, borderPrice, formatPizzaSize, isPizza, money } from "../types";

export default function CartPage() {
  const navigate = useNavigate();
  const { cart, products, borders, additions, subtotal, updateQuantity, user } = useStore();

  return <section className="content-section cart-page">
    <p className="eyebrow red">SEU PEDIDO</p>
    <h1>Seu carrinho</h1>
    <p className="muted">Confira os itens selecionados.</p>
    {cart.length === 0 ? <div className="empty-state"><span>🛒</span><strong>Seu carrinho está vazio</strong><p>Explore o cardápio e adicione seus favoritos.</p><button className="primary-button" onClick={() => navigate("/cardapio")}>Ver cardápio</button></div> : <>
      <div className="cart-list">{cart.map((item) => {
        const selectedVariants = item.flavorIds?.map((id) => products.flatMap((product) => product.variantes).find((entry) => entry.id === id)).filter((variant) => variant !== undefined) ?? [];
        const baseVariant = item.product.variantes.find((entry) => entry.id === item.variantId);
        const base = selectedVariants.length >= 2
          ? Math.round(selectedVariants.reduce((total, variant) => total + variant.preco, 0) / selectedVariants.length)
          : baseVariant?.preco ?? 0;
        const border = borders.find((entry) => entry.id === item.borderId);
        const secondary = borders.find((entry) => entry.id === item.secondaryBorderId);
        const edgePrice = borderPrice(borders, item.borderId, item.secondaryBorderId);
        const extrasPrice = additionPrice(additions, item.additions);
        const flavorNames = item.flavorIds?.map((id) => products.find((product) => product.variantes.some((variant) => variant.id === id))?.nome).filter(Boolean) ?? [];
        const sizeName = selectedVariants[0]?.nome ?? baseVariant?.nome;
        const size = sizeName && isPizza(item.product) ? formatPizzaSize(sizeName) : sizeName;

        return <article className="cart-item" key={item.key}>
          <div className="cart-item-info">
            <h2>{item.flavorIds?.length ? `Pizza com ${item.flavorIds.length} sabores` : item.product.nome}</h2>
            <p>{item.flavorIds?.length ? [size, flavorNames.join(" · ")].filter(Boolean).join(" · ") : size}</p>
            {border && <p>{secondary ? 'Borda mista' : 'Borda'}: {border.nome}{secondary && ` / ${secondary.nome}`} <strong>(+{money(edgePrice)} por pizza)</strong></p>}
            {item.additions?.map(extra => <p key={extra.adicionalId}>Adicional: {additions.find(a => a.id === extra.adicionalId)?.nome ?? "Indisponível"} · {extra.cobertura === "MEIA" ? "Meia" : "Inteira"}</p>)}
            {item.note && <p>Obs.: {item.note}</p>}
            <div className="cart-item-bottom">
              <div className="cart-price-breakdown">
                {border && <small>{money(base * item.quantity)} pizza + {money(edgePrice * item.quantity)} borda</small>}
                {extrasPrice > 0 && <small>+ {money(extrasPrice * item.quantity)} adicionais</small>}
                <strong>{money((base + edgePrice + extrasPrice) * item.quantity)}</strong>
                <small>Total do item{border ? " com borda" : ""}</small>
              </div>
              <div className="quantity-control"><button onClick={() => updateQuantity(item.key, -1)} aria-label="Diminuir quantidade">−</button><span>{item.quantity}</span><button onClick={() => updateQuantity(item.key, 1)} aria-label="Aumentar quantidade">+</button></div>
            </div>
          </div>
        </article>;
      })}</div>
      <aside className="summary-card">
        <h2>Resumo do pedido</h2>
        <div className="summary-line"><span>Subtotal (inclui bordas)</span><strong>{money(subtotal)}</strong></div>
        <div className="summary-line"><span>Taxa de entrega</span><span>A confirmar</span></div>
        <div className="summary-total"><span>Total parcial</span><strong>{money(subtotal)}</strong></div>
        <p className="small-note">{user ? "Você está conectado. Seu pedido ficará associado à sua conta." : "Entre ou crie sua conta para salvar seus dados e continuar com o pedido."} A taxa de entrega e a forma de pagamento aparecem na finalização.</p>
        <button className="primary-button full-button" onClick={() => navigate("/finalizar")}>{user ? "Continuar" : "Entrar para continuar"} <span>→</span></button>
      </aside>
    </>}
  </section>;
}
