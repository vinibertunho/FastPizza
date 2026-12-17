import prisma from "../database/prisma";
import AppError from "../errors/AppError";
import type { z } from "zod";
import { bordaSchema, categoriaSchema } from "../schemas/catalogoSchema";
import { Prisma } from "@prisma/client";
import { permitidoNoCardapioOnline } from "../utils/cardapioOnline";

type CategoriaInput = z.infer<typeof categoriaSchema>;
type BordaInput = z.infer<typeof bordaSchema>;

class CatalogoService {
  async listarCategorias() {
    const categorias = await prisma.categoria.findMany({
      include: { produtos: { where: { disponivel: true }, select: { nome: true } } },
      orderBy: { nome: "asc" },
    });
    return categorias.map(({ produtos, ...categoria }) => ({
      ...categoria,
      _count: { produtos: produtos.filter(({ nome }) => permitidoNoCardapioOnline({ nome, categoria })).length },
    })).filter(categoria => categoria._count.produtos > 0);
  }
  async criarCategoria(dados: CategoriaInput) { return prisma.categoria.create({ data: dados }); }
  async atualizarCategoria(id: number, dados: CategoriaInput) {
    if (!await prisma.categoria.findUnique({ where: { id } })) throw new AppError(404, "CATEGORY_NOT_FOUND", "A categoria solicitada não foi encontrada.");
    return prisma.categoria.update({ where: { id }, data: dados });
  }
  async removerCategoria(id: number) {
    if (!await prisma.categoria.findUnique({ where: { id } })) throw new AppError(404, "CATEGORY_NOT_FOUND", "A categoria solicitada não foi encontrada.");
    try { await prisma.categoria.delete({ where: { id } }); }
    catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
        throw new AppError(409, "CATEGORY_IN_USE", "A categoria possui produtos associados e não pode ser removida.");
      }
      throw error;
    }
  }
  listarBordas() { return prisma.borda.findMany({ where: { disponivel: true }, orderBy: { id: "asc" } }); }
  async criarBorda(dados: BordaInput) { return prisma.borda.create({ data: { ...dados, codigo: dados.codigo ?? null } }); }
  async atualizarBorda(id: number, dados: BordaInput) {
    if (!await prisma.borda.findUnique({ where: { id } })) throw new AppError(404, "BORDER_NOT_FOUND", "A borda solicitada não foi encontrada.");
    return prisma.borda.update({ where: { id }, data: { ...dados, codigo: dados.codigo ?? null } });
  }
  async removerBorda(id: number) {
    if (!await prisma.borda.findUnique({ where: { id } })) throw new AppError(404, "BORDER_NOT_FOUND", "A borda solicitada não foi encontrada.");
    try { await prisma.borda.delete({ where: { id } }); }
    catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
        throw new AppError(409, "BORDER_IN_USE", "A borda possui itens de pedidos associados. Marque-a como indisponível para preservá-los.");
      }
      throw error;
    }
  }
}
export default new CatalogoService();
