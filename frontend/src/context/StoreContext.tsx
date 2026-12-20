import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { request } from "../services/api";
import { additionPrice, borderPrice } from "../types";
import { excludesThreeFlavors } from "../../../shared/pizzaRules";
import type { Addition, AdditionSelection, Border, CartItem, Category, Order, Product, Rodizio, User } from "../types";

function readCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem("fastpizza-cart") || "[]") as CartItem[]; }
  catch { return []; }
}

function readUser(): User | null {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem("fastpizza-user") || "null") as User | null; }
  catch { return null; }
}

function additionKey(extras: AdditionSelection[]) {
  return [...extras].sort((a, b) => a.adicionalId - b.adicionalId).map(a => `${a.adicionalId}-${a.cobertura}`).join(",");
}

type StoreContextValue = {
  products: Product[]; categories: Category[]; borders: Border[]; additions: Addition[]; cart: CartItem[];
  user: User | null; orders: Order[]; rodizio: Rodizio | null; loading: boolean;
  error: string; notice: string; setError: (value: string) => void; setNotice: (value: string) => void;
  catalogError: string; reloadCatalog: () => Promise<void>;
  login: (email: string, senha: string) => Promise<void>;
  register: (data: { nome: string; email: string; telefone: string; senha: string }) => Promise<void>;
  logout: () => void; loadOrders: () => Promise<void>; loadRodizio: () => Promise<void>;
  clearCart: () => void;
  addProduct: (product: Product, variantId: number, borderId: number | null, note: string, secondaryBorderId?: number | null, additions?: AdditionSelection[]) => void;
  addMultiFlavorPizza: (ids: number[], borderId: number | null, note: string, secondaryBorderId?: number | null, additions?: AdditionSelection[]) => void;
  updateQuantity: (key: string, amount: number) => void;
  subtotal: number; cartCount: number;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [borders, setBorders] = useState<Border[]>([]);
  const [additions, setAdditions] = useState<Addition[]>([]);
  const [cart, setCart] = useState<CartItem[]>(readCart);
  const [user, setUser] = useState<User | null>(readUser);
  const [orders, setOrders] = useState<Order[]>([]);
  const [rodizio, setRodizio] = useState<Rodizio | null>(null);
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const reloadCatalog = useCallback(async () => {
    setLoading(true);
    setCatalogError("");
    try {
      const items = await request<Product[]>("/produtos");
      if (!Array.isArray(items)) throw new Error("A API retornou um cardápio inválido.");
      setProducts(items);
      // As categorias já acompanham os produtos e podem ser exibidas imediatamente.
      setCategories([...new Map(items.map(item => [item.categoria.id, item.categoria])).values()]);
    } catch (cause) {
      setCatalogError(cause instanceof Error ? cause.message : "Não foi possível carregar o cardápio.");
    } finally {
      setLoading(false);
    }
    void request<Border[]>("/bordas").then(data => setBorders(Array.isArray(data) ? data : [])).catch(() => setBorders([]));
    void request<Addition[]>("/adicionais").then(data => setAdditions(Array.isArray(data) ? data : [])).catch(() => setAdditions([]));
  }, []);

  useEffect(() => { void reloadCatalog(); }, [reloadCatalog]);

  useEffect(() => { localStorage.setItem("fastpizza-cart", JSON.stringify(cart)); }, [cart]);

  const loadOrders = useCallback(async () => {
    if (!user) { setOrders([]); return; }
    try { setOrders(await request<Order[]>("/pedidos/meus")); }
    catch (e) { setError((e as Error).message); }
  }, [user]);

  const loadRodizio = useCallback(async () => {
    try { setRodizio(await request<Rodizio>("/rodizio")); }
    catch (e) { setRodizio(null); setError((e as Error).message); }
  }, []);

  async function login(email: string, senha: string) {
    const session = await request<{ token: string; usuario: User }>("/usuarios/login", {
      method: "POST", body: JSON.stringify({ email, senha }),
    });
    if (session.usuario.perfil !== "CLIENTE") throw new Error("Este acesso é para clientes da pizzaria.");
    localStorage.setItem("fastpizza-token", session.token);
    localStorage.setItem("fastpizza-user", JSON.stringify(session.usuario));
    setUser(session.usuario);
    setNotice(`Olá, ${session.usuario.nome.split(" ")[0]}!`);
  }

  async function register(data: { nome: string; email: string; telefone: string; senha: string }) {
    await request("/usuarios/cadastro", { method: "POST", body: JSON.stringify(data) });
    await login(data.email, data.senha);
  }

  function logout() {
    localStorage.removeItem("fastpizza-token"); localStorage.removeItem("fastpizza-user");
    setUser(null); setOrders([]); setNotice("Você saiu da sua conta.");
  }

  function addProduct(product: Product, variantId: number, borderId: number | null, note: string, secondaryBorderId?: number | null, extras: AdditionSelection[] = []) {
    const key = `${product.id}:${variantId}:${borderId ?? "none"}:${secondaryBorderId ?? "none"}:${note.trim()}:${additionKey(extras)}`;
    setCart((current) => {
      const existing = current.find((item) => item.key === key);
      return existing
        ? current.map((item) => item.key === key ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { key, product, variantId, borderId: borderId ?? undefined, secondaryBorderId: secondaryBorderId ?? undefined, additions: extras, quantity: 1, note: note.trim() }];
    });
    setNotice(`${product.nome} foi adicionado ao carrinho.`);
  }

  function addMultiFlavorPizza(ids: number[], borderId: number | null, note: string, secondaryBorderId?: number | null, extras: AdditionSelection[] = []) {
    if (ids.length < 2 || ids.length > 3 || new Set(ids).size !== ids.length) throw new Error("Escolha dois ou três sabores diferentes para montar sua pizza.");
    const available = products.flatMap((product) => product.variantes.map((variant) => ({ ...variant, product })));
    const selected = ids.map((id) => available.find((variant) => variant.id === id));
    if (selected.some((variant) => !variant || !variant.product.categoria?.nome.toLocaleUpperCase("pt-BR").startsWith("PIZZA"))) {
      throw new Error("Os sabores escolhidos precisam ser pizzas disponíveis no cardápio.");
    }
    const first = selected[0]!;
    if (selected.some((variant) => variant!.nome !== first.nome)) throw new Error("Escolha sabores do mesmo tamanho.");
    if (ids.length === 3 && first.nome.trim().toLocaleUpperCase("pt-BR") === "BROTO") throw new Error("Pizza broto pode ter no máximo dois sabores.");
    if (ids.length === 3 && selected.some((variant) => variant && excludesThreeFlavors(variant.product))) {
      throw new Error("Um dos sabores escolhidos aceita no máximo dois sabores na pizza.");
    }
    const key = `${ids.length}:${ids.slice().sort((a, b) => a - b).join(":")}:${borderId ?? "none"}:${secondaryBorderId ?? "none"}:${note.trim()}:${additionKey(extras)}`;
    setCart((current) => {
      const existing = current.find((item) => item.key === key);
      return existing
        ? current.map((item) => item.key === key ? { ...item, quantity: item.quantity + 1 } : item)
        : [...current, { key, product: first.product, variantId: first.id, flavorIds: ids, borderId: borderId ?? undefined, secondaryBorderId: secondaryBorderId ?? undefined, additions: extras, quantity: 1, note: note.trim() }];
    });
    setNotice(`Pizza com ${ids.length} sabores adicionada ao carrinho. O preço é a média dos sabores.`);
  }

  function updateQuantity(key: string, amount: number) {
    setCart((current) => current.flatMap((item) => item.key !== key ? [item] : item.quantity + amount <= 0 ? [] : [{ ...item, quantity: item.quantity + amount }]));
  }

  function clearCart() {
    setCart([]);
  }

  const subtotal = useMemo(() => cart.reduce((total, item) => {
    const prices = item.flavorIds?.map((id) => products.flatMap((product) => product.variantes).find((variant) => variant.id === id)?.preco || 0);
    const base = prices && prices.length >= 2 ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : item.product.variantes.find((variant) => variant.id === item.variantId)?.preco || 0;
    return total + (base + borderPrice(borders, item.borderId, item.secondaryBorderId) + additionPrice(additions, item.additions)) * item.quantity;
  }, 0), [cart, products, borders, additions]);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return <StoreContext.Provider value={{ products, categories, borders, additions, cart, user, orders, rodizio, loading, catalogError, reloadCatalog, error, notice, setError, setNotice, login, register, logout, loadOrders, loadRodizio, clearCart, addProduct, addMultiFlavorPizza, updateQuantity, subtotal, cartCount }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("useStore precisa ser usado dentro de StoreProvider.");
  return value;
}
