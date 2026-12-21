import { Prisma, type Endereco as EnderecoPersistido } from "@prisma/client";
import prisma from "../database/prisma";
import AppError from "../errors/AppError";
import Endereco from "../models/Endereco";
import type { z } from "zod";
import { atualizarEnderecoSchema, criarEnderecoSchema } from "../schemas/enderecoSchema";
import viaCepService from "./viacepService";

type CriarEndereco = z.infer<typeof criarEnderecoSchema>;
type AtualizarEndereco = z.infer<typeof atualizarEnderecoSchema>;

class EnderecoService {
  consultarCep(cep: string) {
    return viaCepService.consultar(cep);
  }

  private async clienteIdDoUsuario(usuarioId: number) {
    const cliente = await prisma.cliente.findUnique({ where: { usuarioId }, select: { id: true } });
    if (!cliente) throw new AppError(409, "CUSTOMER_PROFILE_REQUIRED", "O usuário não possui um perfil de cliente para salvar endereços.");
    return cliente.id;
  }

  async listar(usuarioId: number) {
    const clienteId = await this.clienteIdDoUsuario(usuarioId);
    const enderecos = await prisma.endereco.findMany({ where: { clienteId }, orderBy: [{ principal: "desc" }, { criadoEm: "asc" }] });
    return enderecos.map((endereco) => Endereco.carregar(endereco).paraResposta());
  }

  async buscarPorId(usuarioId: number, id: number) {
    const clienteId = await this.clienteIdDoUsuario(usuarioId);
    const endereco = await prisma.endereco.findFirst({ where: { id, clienteId } });
    if (!endereco) throw new AppError(404, "ADDRESS_NOT_FOUND", "O endereço solicitado não foi encontrado.");
    return Endereco.carregar(endereco).paraResposta();
  }

  async criar(usuarioId: number, dados: CriarEndereco) {
    const clienteId = await this.clienteIdDoUsuario(usuarioId);
    return prisma.$transaction(async (tx) => {
      const possuiPrincipal = await tx.endereco.findFirst({ where: { clienteId, principal: true }, select: { id: true } });
      const principal = dados.principal ?? !possuiPrincipal;
      if (principal) await tx.endereco.updateMany({ where: { clienteId, principal: true }, data: { principal: false } });
      const endereco = await tx.endereco.create({
        data: {
          clienteId,
          apelido: dados.apelido ?? null,
          cep: dados.cep ?? null,
          logradouro: dados.logradouro,
          numero: dados.numero,
          complemento: dados.complemento ?? null,
          bairro: dados.bairro,
          cidade: dados.cidade,
          uf: dados.uf,
          principal,
        },
      });
      return Endereco.carregar(endereco).paraResposta();
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async atualizar(usuarioId: number, id: number, dados: AtualizarEndereco) {
    const clienteId = await this.clienteIdDoUsuario(usuarioId);
    return prisma.$transaction(async (tx) => {
      const atual = await tx.endereco.findFirst({ where: { id, clienteId } });
      if (!atual) throw new AppError(404, "ADDRESS_NOT_FOUND", "O endereço solicitado não foi encontrado.");
      if (atual.principal && dados.principal === false) {
        const outro = await tx.endereco.findFirst({ where: { clienteId, id: { not: id } }, orderBy: { criadoEm: "asc" } });
        if (!outro) throw new AppError(409, "PRIMARY_ADDRESS_REQUIRED", "Cadastre outro endereço antes de remover o endereço principal.");
        await tx.endereco.update({ where: { id: outro.id }, data: { principal: true } });
      }
      if (dados.principal === true) {
        await tx.endereco.updateMany({ where: { clienteId, principal: true, id: { not: id } }, data: { principal: false } });
      }
      const data: Prisma.EnderecoUpdateInput = {};
      if (dados.apelido !== undefined) data.apelido = dados.apelido;
      if (dados.cep !== undefined) data.cep = dados.cep;
      if (dados.logradouro !== undefined) data.logradouro = dados.logradouro;
      if (dados.numero !== undefined) data.numero = dados.numero;
      if (dados.complemento !== undefined) data.complemento = dados.complemento;
      if (dados.bairro !== undefined) data.bairro = dados.bairro;
      if (dados.cidade !== undefined) data.cidade = dados.cidade;
      if (dados.uf !== undefined) data.uf = dados.uf;
      if (dados.principal !== undefined) data.principal = dados.principal;
      const atualizado = await tx.endereco.update({ where: { id }, data });
      return Endereco.carregar(atualizado).paraResposta();
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async remover(usuarioId: number, id: number) {
    const clienteId = await this.clienteIdDoUsuario(usuarioId);
    return prisma.$transaction(async (tx) => {
      const atual = await tx.endereco.findFirst({ where: { id, clienteId } });
      if (!atual) throw new AppError(404, "ADDRESS_NOT_FOUND", "O endereço solicitado não foi encontrado.");
      await tx.endereco.delete({ where: { id } });
      if (atual.principal) {
        const proximo = await tx.endereco.findFirst({ where: { clienteId }, orderBy: { criadoEm: "asc" } });
        if (proximo) await tx.endereco.update({ where: { id: proximo.id }, data: { principal: true } });
      }
      return atual;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }
}

export default new EnderecoService();
