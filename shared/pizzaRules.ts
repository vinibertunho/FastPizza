type PizzaIngredients = { nome?: string; ingredientes?: readonly string[] };

const restrictedIngredients = ["file mignon", "filet mignon", "camarao", "bacalhau", "alho poro", "berinjela"];

export function excludesThreeFlavors(product: PizzaIngredients): boolean {
  const text = [product.nome ?? "", ...(product.ingredientes ?? [])]
    .join(" ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ");
  return restrictedIngredients.some((ingredient) => new RegExp(`\\b${ingredient}\\b`).test(text));
}
