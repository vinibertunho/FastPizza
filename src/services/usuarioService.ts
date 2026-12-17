import bcrypt from "bcryptjs";
import { Perfil, Prisma } from "@prisma/client";
import prisma from "../database/prisma";
import AppError from "../errors/AppError";
import { gerarToken } from "../utils/jwt";
import type { z } from "zod";
import {
  administradorSchema,
  atualizarUsuarioSchema,
  cadastroSchema,
  loginSchema,
} from "../schemas/usuarioSchema";
import Usuario from "../models/Usuario";

type Cadastro = z.infer<typeof cadastroSchema>;
type Administrador = z.infer<typeof administradorSchema>;
type AtualizacaoUsuario = z.infer<typeof atualizarUsuarioSchema>;

const usuarioPublico = {
  id: true,
  nome: true,
  email: true,
  perfil: true,
  ativo: true,
  criadoEm: true,
  cliente: { select: { id: true, nome: true, telefone: true } },
} as const;

// Hash público sem conta associada, usado para reduzir diferenças de tempo no login.
const senhaInexistente = "$2b$12$vY6A7nbYO4U2puOATdi3GubcN9RJ/xX/VREwvkeLqMY1whijR03Ze";

class UsuarioService {
  async cadastrarCliente(dados: Cadastro) {
    const hash = await bcrypt.hash(dados.senha, 12);
    const usuario = await prisma.usuario.create({
      data: {
        nome: dados.nome,
        email: dados.email,
        senha: hash,
        perfil: Perfil.CLIENTE,
        cliente: { create: { nome: dados.nome, telefone: dados.telefone } },
      },
      select: usuarioPublico,
    });
    return usuario;
  }

  async login(dados: z.infer<typeof loginSchema>) {
    const usuario = await prisma.usuario.findUnique({
      where: { email: dados.email },
    });
    if (!usuario) {
      await bcrypt.compare(dados.senha, senhaInexistente);
      throw new AppError(
        401,
        "INVALID_CREDENTIALS",
        "E-mail ou senha inválidos.",
      );
    }
    const modelo = Usuario.carregar(usuario);
    if (!(await modelo.podeAutenticar(dados.senha))) {
      throw new AppError(
        401,
        "INVALID_CREDENTIALS",
        "E-mail ou senha inválidos.",
      );
    }
    return {
      token: gerarToken({ id: modelo.id, perfil: modelo.perfil, senhaHash: usuario.senha }),
      usuario: modelo.dadosParaLogin(),
    };
  }

  async obterPorId(id: number) {
    const usuario = await prisma.usuario.findUnique({
      where: { id },
      select: usuarioPublico,
    });
    if (!usuario)
      throw new AppError(
        404,
        "USER_NOT_FOUND",
        "O usuário solicitado não foi encontrado.",
      );
    return usuario;
  }

  async listar() {
    return prisma.usuario.findMany({
      select: usuarioPublico,
      orderBy: { nome: "asc" },
    });
  }

  async criarAdministrador(dados: Administrador) {
    const hash = await bcrypt.hash(dados.senha, 12);
    return prisma.usuario.create({
      data: {
        nome: dados.nome,
        email: dados.email,
        senha: hash,
        perfil: dados.perfil as Perfil,
      },
      select: usuarioPublico,
    });
  }

  async atualizar(
    id: number,
    dados: AtualizacaoUsuario,
    solicitanteId: number,
  ) {
    return prisma.$transaction(
      async (tx) => {
        const atual = await tx.usuario.findUnique({
          where: { id },
          include: { cliente: true },
        });
        if (!atual)
          throw new AppError(
            404,
            "USER_NOT_FOUND",
            "O usuário solicitado não foi encontrado.",
          );
        const modelo = Usuario.carregar(atual);
        if (!modelo.podePerderAcessoDeAdministrador(solicitanteId, dados)) {
          throw new AppError(
            409,
            "CANNOT_REMOVE_OWN_ACCESS",
            "Você não pode remover seu próprio acesso de administrador.",
          );
        }
        if (dados.perfil === "CLIENTE" && !atual.cliente) {
          throw new AppError(
            409,
            "CUSTOMER_PROFILE_REQUIRED",
            "Vincule um perfil de cliente antes de alterar este usuário para CLIENTE.",
          );
        }
        if (
          atual.perfil === Perfil.SUPER_ADMIN &&
          atual.ativo &&
          (dados.ativo === false ||
            (dados.perfil && dados.perfil !== "SUPER_ADMIN"))
        ) {
          const outros = await tx.usuario.count({
            where: { perfil: Perfil.SUPER_ADMIN, ativo: true, NOT: { id } },
          });
          if (outros === 0)
            throw new AppError(
              409,
              "LAST_SUPER_ADMIN",
              "O sistema precisa manter ao menos um SUPER_ADMIN ativo.",
            );
        }
        const data: Prisma.UsuarioUpdateInput = {};
        if (dados.nome !== undefined) data.nome = dados.nome;
        if (dados.email !== undefined) data.email = dados.email;
        if (dados.perfil !== undefined) data.perfil = dados.perfil as Perfil;
        if (dados.ativo !== undefined) data.ativo = dados.ativo;
        if (dados.senha !== undefined)
          data.senha = await bcrypt.hash(dados.senha, 12);
        if (dados.telefone !== undefined && !atual.cliente) {
          throw new AppError(
            409,
            "CUSTOMER_PROFILE_REQUIRED",
            "Este usuário não possui cadastro de cliente para atualizar o telefone.",
          );
        }
        if (dados.telefone !== undefined && atual.cliente) {
          await tx.cliente.update({
            where: { usuarioId: id },
            data: {
              telefone: dados.telefone,
              ...(dados.nome !== undefined ? { nome: dados.nome } : {}),
            },
          });
        } else if (dados.nome !== undefined && atual.cliente) {
          await tx.cliente.update({
            where: { usuarioId: id },
            data: { nome: dados.nome },
          });
        }
        return tx.usuario.update({
          where: { id },
          data,
          select: usuarioPublico,
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async desativar(id: number, solicitanteId: number) {
    return this.atualizar(id, { ativo: false }, solicitanteId);
  }
}

export default new UsuarioService();
