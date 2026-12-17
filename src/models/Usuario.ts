import bcrypt from "bcryptjs";
import type { Perfil, Usuario as UsuarioPersistido } from "@prisma/client";

type DadosDeAcesso = {
  perfil?: Perfil | undefined;
  ativo?: boolean | undefined;
};

/** Entidade de domínio do usuário: mantém a regra de autenticação e proteção de acesso. */
export default class Usuario {
  readonly id: number;
  readonly nome: string;
  readonly email: string;
  readonly perfil: Perfil;
  readonly ativo: boolean;
  #senhaHash: string;

  private constructor(
    dados: Pick<
      UsuarioPersistido,
      "id" | "nome" | "email" | "senha" | "perfil" | "ativo"
    >,
  ) {
    this.id = dados.id;
    this.nome = dados.nome;
    this.email = dados.email;
    this.#senhaHash = dados.senha;
    this.perfil = dados.perfil;
    this.ativo = dados.ativo;
  }

  static carregar(
    dados: Pick<
      UsuarioPersistido,
      "id" | "nome" | "email" | "senha" | "perfil" | "ativo"
    >,
  ) {
    return new Usuario(dados);
  }

  async podeAutenticar(senha: string): Promise<boolean> {
    const senhaCorreta = await bcrypt.compare(senha, this.#senhaHash);
    return this.ativo && senhaCorreta;
  }

  podePerderAcessoDeAdministrador(
    solicitanteId: number,
    alteracao: DadosDeAcesso,
  ): boolean {
    if (this.id !== solicitanteId) return true;
    return (
      alteracao.ativo !== false &&
      (alteracao.perfil === undefined || alteracao.perfil === "SUPER_ADMIN")
    );
  }

  dadosParaLogin() {
    return {
      id: this.id,
      nome: this.nome,
      email: this.email,
      perfil: this.perfil,
    };
  }
}
