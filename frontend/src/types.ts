export type Variant = { id: number; nome: string; preco: number };
export type Category = { id: number; nome: string };
export type Product = {
  id: number;
  codigo: string | null;
  nome: string;
  descricao: string | null;
  ingredientes: string[];
  imagem: string | null;
  disponivel: boolean;
  categoriaId: number;
  categoria: Category;
  variantes: Variant[];
};
export type Border = { id: number; nome: string; preco: number };
export type Addition = { id: number; nome: string; precoMeia: number; precoInteira: number };
export type AdditionSelection = { adicionalId: number; cobertura: "MEIA" | "INTEIRA" };
export const additionPrice = (additions: Addition[], selections: AdditionSelection[] = []) =>
  selections.reduce((total, selection) => {
    const addition = additions.find(a => a.id === selection.adicionalId);
    return total + (addition ? selection.cobertura === "MEIA" ? addition.precoMeia : addition.precoInteira : 0);
  }, 0);
export const borderPrice = (borders: Border[], first?: number | null, second?: number | null) => {
  const a = borders.find((border) => border.id === first)?.preco ?? 0;
  const b = borders.find((border) => border.id === second)?.preco;
  return b === undefined ? a : Math.round((a + b) / 2);
};
export type User = { id: number; nome: string; email: string; perfil: string };
export type Address = {
  id: number;
  apelido: string | null;
  cep: string | null;
  logradouro: string;
  numero: string;
  complemento: string | null;
  bairro: string;
  cidade: string;
  uf: string;
  principal: boolean;
};
export type CartItem = {
  key: string;
  product: Product;
  variantId?: number;
  flavorIds?: number[];
  borderId?: number;
  secondaryBorderId?: number;
  additions?: AdditionSelection[];
  quantity: number;
  note: string;
};
export type Order = { id: number; status: string; tipoEntrega: string; total: number; criadoEm: string; motivoCancelamento?: string | null; previsaoEntregaEm?: string | null; previsaoEntregaMinutos?: number | null };
export type Rodizio = {
  precoAdulto: number;
  precoCrianca: number;
  idadeMinima: number;
  idadeMaxima: number;
  dias: string[];
  horarioInicio: string;
  horarioFim: string;
  saboresSalgados: string[];
  saboresDoces: string[];
};

export const money = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const isPizza = (product: Product) =>
  product.categoria?.nome?.toLocaleUpperCase("pt-BR").startsWith("PIZZA");

export function formatPizzaSize(name: string): string {
  const normalized = name.trim().toLocaleUpperCase("pt-BR");
  if (normalized === "GRANDE") return "Grande · 8 fatias";
  if (normalized === "BROTO") return "Broto";
  return name;
}

const categoryLabels: Record<string, string> = {
  PIZZAS_SALGADAS: "Pizza Salgada",
  PIZZA_SALGADA: "Pizza Salgada",
  PIZZAS_DOCES: "Pizza Doce",
  PIZZA_DOCE: "Pizza Doce",
  APERITIVOS: "Bebidas Alcoólicas",
  REFRIGERANTES: "Bebidas",
  DRINKS: "Drinks e Coquetéis",
  CERVEJAS: "Cervejas",
  CHOPP: "Chopp",
  SUCOS: "Sucos",
  CALZONE: "Calzone",
  SOBREMESAS: "Sobremesas",
  CAFE: "Café",
  PORCOES: "Porções",
  SERVICOS: "Taxas e Serviços",
  BORDAS: "Bordas Recheadas",
};

const categoryDisplayOrder: Record<string, number> = {
  PIZZAS_SALGADAS: 1,
  PIZZAS_DOCES: 2,
  CALZONE: 3,
  PORCOES: 4,
  REFRIGERANTES: 5,
  SUCOS: 6,
  CERVEJAS: 7,
  CHOPP: 8,
  DRINKS: 9,
  APERITIVOS: 10,
  CAFE: 11,
  SOBREMESAS: 12,
  SERVICOS: 13,
  BORDAS: 14,
};

export const formatCategoryName = (name?: string | null) => {
  if (!name?.trim()) return "Cardápio";
  const normalized = name.trim().replace(/\s+/g, "_").toLocaleUpperCase("pt-BR");
  if (categoryLabels[normalized]) return categoryLabels[normalized];
  return name.trim().replace(/[_-]+/g, " ").toLocaleLowerCase("pt-BR").replace(/(^|\s)\p{L}/gu, (letter) => letter.toLocaleUpperCase("pt-BR"));
};

export const sortCategoriesForDisplay = (categories: Category[]) =>
  [...categories].sort((left, right) => {
    const leftKey = left.nome.trim().replace(/\s+/g, "_").toLocaleUpperCase("pt-BR");
    const rightKey = right.nome.trim().replace(/\s+/g, "_").toLocaleUpperCase("pt-BR");
    const orderDifference = (categoryDisplayOrder[leftKey] ?? 99) - (categoryDisplayOrder[rightKey] ?? 99);
    return orderDifference || formatCategoryName(left.nome).localeCompare(formatCategoryName(right.nome), "pt-BR");
  });
