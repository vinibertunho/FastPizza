import AppError from "../errors/AppError";
import { excludesThreeFlavors } from "../../shared/pizzaRules";

type VarianteSabor = {
  nome: string;
  produto: { nome?: string; ingredientes?: readonly string[]; categoria: { nome: string } };
};

/** Regras de preço e subtotal de uma linha da comanda. Valores em centavos. */
export default class ItemPedido {
  constructor(
    readonly quantidade: number,
    readonly precoUnitario: number,
    readonly precoBorda: number,
  ) {}

  static validarSabores(variantes: readonly VarianteSabor[]): void {
    if (variantes.length < 2 || variantes.length > 3 || variantes.some((variante) => !variante.produto.categoria.nome.toUpperCase().startsWith("PIZZA"))) {
      throw new AppError(400, "INVALID_PIZZA_FLAVOR", "Escolha dois ou três sabores de produtos da categoria de pizzas.");
    }
    if (variantes.length === 3 && variantes.some((variante) => variante.nome.trim().toLocaleUpperCase("pt-BR") === "BROTO")) {
      throw new AppError(400, "BROTO_THREE_FLAVORS_NOT_ALLOWED", "Pizza broto pode ter no máximo dois sabores.");
    }
    if (variantes.length === 3 && variantes.some((variante) => excludesThreeFlavors(variante.produto))) {
      throw new AppError(400, "PIZZA_THREE_FLAVORS_NOT_ALLOWED", "Um dos sabores escolhidos aceita no máximo dois sabores na pizza.");
    }
    if (new Set(variantes.map((variante) => variante.nome)).size !== 1) {
      throw new AppError(400, "PIZZA_FLAVOR_SIZE_MISMATCH", "Os sabores precisam ter o mesmo tamanho.");
    }
  }

  static validarTresSabores(variantes: readonly VarianteSabor[]): void {
    if (variantes.length !== 3) throw new AppError(400, "INVALID_PIZZA_FLAVOR", "Escolha exatamente três sabores de pizza.");
    this.validarSabores(variantes);
  }

  static calcularPrecoMedioSabores(precos: readonly number[]): number {
    if (precos.length < 2 || precos.length > 3 || precos.some((preco) => !Number.isSafeInteger(preco) || preco < 0)) {
      throw new RangeError("O cálculo exige dois ou três preços válidos em centavos.");
    }
    return Math.round(precos.reduce((total, preco) => total + preco, 0) / precos.length);
  }

  static calcularPrecoTresSabores(precos: readonly number[]): number {
    if (precos.length !== 3) throw new RangeError("O cálculo exige exatamente três preços válidos em centavos.");
    return this.calcularPrecoMedioSabores(precos);
  }

  get subtotal(): number {
    return (this.precoUnitario + this.precoBorda) * this.quantidade;
  }
}
