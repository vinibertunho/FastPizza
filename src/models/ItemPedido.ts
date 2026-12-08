import AppError from "../errors/AppError";

type VarianteSabor = {
  nome: string;
  produto: { categoria: { nome: string } };
};

/** Regras de preço e subtotal de uma linha da comanda. Valores em centavos. */
export default class ItemPedido {
  constructor(
    readonly quantidade: number,
    readonly precoUnitario: number,
    readonly precoBorda: number,
  ) {}

  static validarTresSabores(variantes: readonly VarianteSabor[]): void {
    if (variantes.length !== 3 || variantes.some((variante) => !variante.produto.categoria.nome.toUpperCase().startsWith("PIZZA"))) {
      throw new AppError(400, "INVALID_PIZZA_FLAVOR", "Os três sabores precisam ser produtos da categoria de pizzas.");
    }
    if (new Set(variantes.map((variante) => variante.nome)).size !== 1) {
      throw new AppError(400, "PIZZA_FLAVOR_SIZE_MISMATCH", "Os três sabores precisam ter o mesmo tamanho.");
    }
  }

  static calcularPrecoTresSabores(precos: readonly number[]): number {
    if (precos.length !== 3 || precos.some((preco) => !Number.isSafeInteger(preco) || preco < 0)) {
      throw new RangeError("O cálculo exige exatamente três preços válidos em centavos.");
    }
    return Math.round(precos.reduce((total, preco) => total + preco, 0) / 3);
  }

  get subtotal(): number {
    return (this.precoUnitario + this.precoBorda) * this.quantidade;
  }
}
