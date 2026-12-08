import type { Endereco as EnderecoPersistido } from "@prisma/client";

/** Entidade de endereço do cliente e snapshot imutável para o pedido. */
export default class Endereco {
  #dados: EnderecoPersistido;

  private constructor(dados: EnderecoPersistido) {
    this.#dados = dados;
  }

  static carregar(dados: EnderecoPersistido) {
    return new Endereco(dados);
  }

  paraResposta(): EnderecoPersistido {
    return this.#dados;
  }

  paraSnapshotDePedido() {
    return {
      enderecoId: this.#dados.id,
      cep: this.#dados.cep,
      endereco: this.#dados.logradouro,
      numero: this.#dados.numero,
      complemento: this.#dados.complemento,
      bairro: this.#dados.bairro,
      cidade: this.#dados.cidade,
      uf: this.#dados.uf,
    };
  }
}
