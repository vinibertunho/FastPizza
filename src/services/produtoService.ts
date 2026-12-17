import prisma from "../database/prisma";
import AppError from "../errors/AppError";
import type { z } from "zod";
import { produtoSchema } from "../schemas/catalogoSchema";
import Produto from "../models/Produto";
import { permitidoNoCardapioOnline } from "../utils/cardapioOnline";
import { Prisma } from "@prisma/client";

type ProdutoInput = z.infer<typeof produtoSchema>;
const detalhe = { categoria: true, variantes: { orderBy: { id: "asc" as const } } };
function dadosPrisma(dados: ProdutoInput) {
  return {
    codigo: dados.codigo ?? null,
    nome: dados.nome,
    descricao: dados.descricao ?? null,
    ingredientes: dados.ingredientes,
    imagem: dados.imagem ?? null,
    disponivel: dados.disponivel,
    categoriaId: dados.categoriaId,
    variantes: { create: dados.variantes },
  };
}

class ProdutoService {
  async listar() {
    const produtos = await prisma.produto.findMany({ where: { disponivel: true }, include: detalhe });
    return produtos
      .filter(permitidoNoCardapioOnline)
      .map((produto) => Produto.carregar(produto))
      .sort((a, b) => a.compararCodigo(b))
      .map((produto) => produto.paraResposta());
  }
  async listarGerenciamento() {
    const produtos = await prisma.produto.findMany({ include: detalhe });
    return produtos
      .map((produto) => Produto.carregar(produto))
      .sort((a, b) => a.compararCodigo(b))
      .map((produto) => produto.paraResposta());
  }
  async buscarPorId(id: number, incluirIndisponivel = false) {
    const produto = await prisma.produto.findUnique({ where: { id }, include: detalhe });
    if (!produto || (!incluirIndisponivel && (!produto.disponivel || !permitidoNoCardapioOnline(produto)))) throw new AppError(404, "PRODUCT_NOT_FOUND", "O produto solicitado não foi encontrado.");
    return Produto.carregar(produto).paraResposta();
  }
  async buscarPorCategoria(categoriaId: number) {
    const produtos = await this.listar();
    return produtos.filter((produto) => produto.categoriaId === categoriaId);
  }
  async criar(dados: ProdutoInput) {
    const produto = await prisma.produto.create({ data: dadosPrisma(dados), include: detalhe });
    return Produto.carregar(produto).paraResposta();
  }
  async atualizar(id: number, dados: ProdutoInput) {
    await this.buscarPorId(id, true);
    return prisma.$transaction(async (tx) => {
      const { variantes, ...produtoDados } = dadosPrisma(dados);
      await tx.produto.update({ where: { id }, data: produtoDados });
      for (const variante of dados.variantes) {
        const existente = await tx.variante.findFirst({ where: { produtoId: id, nome: variante.nome } });
        if (existente) {
          await tx.variante.update({ where: { id: existente.id }, data: { preco: variante.preco } });
        } else {
          await tx.variante.create({ data: { produtoId: id, ...variante } });
        }
      }
      const produto = await tx.produto.findUniqueOrThrow({ where: { id }, include: detalhe });
      return Produto.carregar(produto).paraResposta();
    });
  }
  async alterarDisponibilidade(id: number, disponivel: boolean) {
    const atual = await prisma.produto.findUnique({ where: { id }, include: detalhe });
    if (!atual) throw new AppError(404, "PRODUCT_NOT_FOUND", "O produto solicitado não foi encontrado.");
    if (!atual.categoria.nome.toLocaleUpperCase("pt-BR").includes("PIZZA")) {
      throw new AppError(400, "NOT_A_PIZZA_FLAVOR", "A disponibilidade por sabor só pode ser alterada para produtos de pizza.");
    }
    const produto = await prisma.produto.update({ where: { id }, data: { disponivel }, include: detalhe });
    return Produto.carregar(produto).paraResposta();
  }
  async remover(id: number) {
    await this.buscarPorId(id, true);
    try { await prisma.produto.delete({ where: { id } }); }
    catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
        throw new AppError(409, "PRODUCT_IN_USE", "O produto possui itens associados e não pode ser removido.");
      }
      throw error;
    }
  }
}
export default new ProdutoService();
