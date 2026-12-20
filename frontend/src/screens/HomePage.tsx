"use client";

import { useNavigate } from "../lib/navigation";
import ProductCard from "../components/ProductCard";
import { useStore } from "../context/StoreContext";
import Icon from "../components/Icon";
import { formatCategoryName, sortCategoriesForDisplay, type Product } from "../types";

export default function HomePage({ initialProducts = [] }: { initialProducts?: Product[] }) {
  const { products: loadedProducts, categories: loadedCategories, loading: catalogLoading } = useStore();
  const products = loadedProducts.length ? loadedProducts : initialProducts;
  const loading = catalogLoading && products.length === 0;
  const categories = loadedCategories.length ? loadedCategories : [...new Map(products.map(item => [item.categoria.id, item.categoria])).values()];
  const navigate = useNavigate();
  const orderedCategories = sortCategoriesForDisplay(categories);
  const categoryIcons = ["pizza", "sparkles", "bag", "clock", "book"] as const;
  return <><section className="hero-banner" data-gsap="reveal"><div><p className="eyebrow">Feita para matar a vontade</p><h1>Sabor que<br />chega junto.</h1><p>Seu próximo momento favorito começa com uma boa pizza. Escolha no cardápio e monte seu pedido.</p><button className="gold-button" onClick={() => navigate("/cardapio")}>Explorar cardápio <Icon name="arrow" /></button></div></section><section className="content-section" data-gsap="reveal"><div className="section-title"><h2>O que vai ser hoje?</h2><button className="text-link" onClick={() => navigate("/cardapio")}>Ver tudo <Icon name="arrow" /></button></div><div className="category-grid">{orderedCategories.map((category, index) => <button className="category-card" key={category.id} onClick={() => navigate(`/cardapio?categoria=${category.id}`)}><span className="category-icon"><Icon name={categoryIcons[index % categoryIcons.length]} /></span><span>{formatCategoryName(category.nome)}</span></button>)}</div></section><section className="content-section" data-gsap="reveal"><div className="section-title"><h2>Escolhas da casa</h2><button className="text-link" onClick={() => navigate("/cardapio")}>Ver cardápio <Icon name="arrow" /></button></div>{loading ? <div className="loading">Carregando o cardápio…</div> : <div className="product-grid">{products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} onSelect={(item) => navigate(`/produto/${item.id}`)} />)}</div>}</section><button className="rodizio-promo" data-gsap="reveal" onClick={() => navigate("/rodizio")}><span><Icon name="sparkles" /></span><div><strong>Explorar rodízio</strong><small>Veja os sabores, dias e horários</small></div><b><Icon name="arrow" /></b></button></>;
}
