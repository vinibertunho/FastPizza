import type { Product } from "../types";
import { formatCategoryName, money } from "../types";
import Icon from "./Icon";

export default function ProductCard({ product, onSelect }: { product: Product; onSelect: (product: Product) => void }) {
  const variant = product.variantes[0];
  return <article className="product-card"><button className="product-name-panel" onClick={() => onSelect(product)} aria-label={`Ver ${product.nome}`}><span>{formatCategoryName(product.categoria?.nome)}</span><strong>{product.nome}</strong></button><div className="product-card-body"><p>{product.descricao || product.ingredientes.join(", ")}</p><div className="product-card-bottom"><div><small>A partir de</small><strong>{variant ? money(variant.preco) : "Consulte"}</strong></div><button onClick={() => onSelect(product)} aria-label={`Adicionar ${product.nome}`}><Icon name="plus" /></button></div></div></article>;
}
