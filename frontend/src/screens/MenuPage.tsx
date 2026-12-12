import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "../lib/navigation";
import ProductCard from "../components/ProductCard";
import { useStore } from "../context/StoreContext";
import Icon from "../components/Icon";
import { formatCategoryName, sortCategoriesForDisplay } from "../types";

export default function MenuPage() {
  const { products, categories, loading } = useStore();
  const orderedCategories = useMemo(() => sortCategoriesForDisplay(categories), [categories]);
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const categoryId = Number(params.get("categoria")) || null;
  const visible = useMemo(() => products.filter((product) => (!categoryId || product.categoriaId === categoryId) && (!query || `${product.nome} ${product.ingredientes.join(" ")}`.toLocaleLowerCase("pt-BR").includes(query.toLocaleLowerCase("pt-BR")))), [products, categoryId, query]);
  const groups = useMemo(() => orderedCategories.map((category) => ({ category, products: visible.filter((product) => product.categoriaId === category.id) })).filter((group) => group.products.length > 0), [orderedCategories, visible]);
  const chooseCategory = (id: number | null) => { if (id) setParams({ categoria: String(id) }); else setParams({}); };
  return <section className="content-section menu-page"><p className="eyebrow red">NOSSO CARDÁPIO</p><h1>Escolha o que vai pedir</h1><div className="search-box"><span><Icon name="search" /></span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="O que vamos comer hoje?" /><button onClick={() => document.activeElement instanceof HTMLElement && document.activeElement.blur()}>Buscar</button></div><div className="filter-row"><button className={!categoryId ? "active" : ""} onClick={() => chooseCategory(null)}>Tudo</button>{orderedCategories.map((category) => <button className={categoryId === category.id ? "active" : ""} key={category.id} onClick={() => chooseCategory(category.id)}>{formatCategoryName(category.nome)}</button>)}</div>{loading ? <div className="loading">Carregando o cardápio…</div> : groups.length ? groups.map(({ category, products: categoryProducts }) => <section className="menu-category-section" key={category.id}><div className="menu-category-heading"><h2>{formatCategoryName(category.nome)}</h2><span>{categoryProducts.length} {categoryProducts.length === 1 ? "opção" : "opções"}</span></div><div className={`product-grid ${category.nome.toLocaleUpperCase("pt-BR").startsWith("PIZZA") ? "product-list" : ""}`}>{categoryProducts.map((product) => <ProductCard key={product.id} product={product} onSelect={(item) => navigate(`/produto/${item.id}`)} />)}</div></section>) : <div className="empty-state">Nenhum item encontrado com esse filtro.</div>}</section>;
}
