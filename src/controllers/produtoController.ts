import type { RequestHandler } from "express";
import produtoService from "../services/produtoService";
import { disponibilidadeProdutoSchema, produtoSchema } from "../schemas/catalogoSchema";
import { sucesso } from "../utils/apiResponse";
import AppError from "../errors/AppError";

function idValido(valor: unknown, entidade: string): number {
  const id = Number(Array.isArray(valor) ? valor[0] : valor);
  if (!Number.isSafeInteger(id) || id <= 0)
    throw new AppError(
      400,
      "INVALID_ID",
      `O identificador de ${entidade} é inválido.`,
    );
  return id;
}

class ProdutoController {
  listar: RequestHandler = async (_req, res) =>
    sucesso(
      res,
      200,
      "Produtos consultados com sucesso.",
      await produtoService.listar(),
    );
  listarGerenciamento: RequestHandler = async (_req, res) =>
    sucesso(
      res,
      200,
      "Produtos consultados com sucesso.",
      await produtoService.listarGerenciamento(),
    );
  buscarPorId: RequestHandler = async (req, res) =>
    sucesso(
      res,
      200,
      "Produto consultado com sucesso.",
      await produtoService.buscarPorId(idValido(req.params.id, "produto")),
    );
  buscarPorIdAdmin: RequestHandler = async (req, res) =>
    sucesso(
      res,
      200,
      "Produto consultado com sucesso.",
      await produtoService.buscarPorId(
        idValido(req.params.id, "produto"),
        true,
      ),
    );
  buscarPorCategoria: RequestHandler = async (req, res) =>
    sucesso(
      res,
      200,
      "Produtos consultados com sucesso.",
      await produtoService.buscarPorCategoria(
        idValido(req.params.categoriaId, "categoria"),
      ),
    );
  criar: RequestHandler = async (req, res) =>
    sucesso(
      res,
      201,
      "Produto cadastrado com sucesso.",
      await produtoService.criar(produtoSchema.parse(req.body)),
    );
  atualizar: RequestHandler = async (req, res) =>
    sucesso(
      res,
      200,
      "Produto atualizado com sucesso.",
      await produtoService.atualizar(
        idValido(req.params.id, "produto"),
        produtoSchema.parse(req.body),
      ),
    );
  alterarDisponibilidade: RequestHandler = async (req, res) => {
    const { disponivel } = disponibilidadeProdutoSchema.parse(req.body);
    return sucesso(
      res,
      200,
      disponivel ? "Sabor reativado no cardápio." : "Sabor pausado no cardápio.",
      await produtoService.alterarDisponibilidade(
        idValido(req.params.id, "produto"),
        disponivel,
      ),
    );
  };
  remover: RequestHandler = async (req, res) => {
    await produtoService.remover(idValido(req.params.id, "produto"));
    return sucesso(res, 200, "Produto removido com sucesso.", null);
  };
}
export default new ProdutoController();
