import type { Prisma } from "@prisma/client";

type ProdutoPersistido = Prisma.ProdutoGetPayload<{
  include: { categoria: true; variantes: true };
}>;

/** Entidade de domínio de produto, incluindo a ordenação numérica do código do cardápio. */
export default class Produto {
  #dados: ProdutoPersistido;

  private constructor(dados: ProdutoPersistido) {
    this.#dados = dados;
  }

  static carregar(dados: ProdutoPersistido) {
    return new Produto(dados);
  }

  private codigoOrdenavel(): number {
    if (this.#dados.codigo === null) return Number.POSITIVE_INFINITY;
    const codigo = Number(this.#dados.codigo);
    return Number.isFinite(codigo) ? codigo : Number.POSITIVE_INFINITY;
  }

  compararCodigo(outro: Produto): number {
    return (
      this.codigoOrdenavel() - outro.codigoOrdenavel() ||
      this.#dados.id - outro.#dados.id
    );
  }

  paraResposta(): ProdutoPersistido {
    return this.#dados;
  }
}
