import type { RequestHandler } from "express";
import catalogoService from "../services/catalogoService";
import { bordaSchema, categoriaSchema } from "../schemas/catalogoSchema";
import { sucesso } from "../utils/apiResponse";
import AppError from "../errors/AppError";

function validarId(value: unknown) {
  const id = Number(Array.isArray(value) ? value[0] : value);
  if (!Number.isSafeInteger(id) || id <= 0)
    throw new AppError(
      400,
      "INVALID_ID",
      "O identificador informado é inválido.",
    );
  return id;
}

class CatalogoController {
  categorias: RequestHandler = async (_req, res) =>
    sucesso(
      res,
      200,
      "Categorias consultadas com sucesso.",
      await catalogoService.listarCategorias(),
    );
  criarCategoria: RequestHandler = async (req, res) =>
    sucesso(
      res,
      201,
      "Categoria cadastrada com sucesso.",
      await catalogoService.criarCategoria(categoriaSchema.parse(req.body)),
    );
  atualizarCategoria: RequestHandler = async (req, res) =>
    sucesso(
      res,
      200,
      "Categoria atualizada com sucesso.",
      await catalogoService.atualizarCategoria(
        validarId(req.params.id),
        categoriaSchema.parse(req.body),
      ),
    );
  removerCategoria: RequestHandler = async (req, res) => {
    await catalogoService.removerCategoria(validarId(req.params.id));
    return sucesso(res, 200, "Categoria removida com sucesso.", null);
  };
  bordas: RequestHandler = async (_req, res) =>
    sucesso(
      res,
      200,
      "Bordas consultadas com sucesso.",
      await catalogoService.listarBordas(),
    );
  criarBorda: RequestHandler = async (req, res) =>
    sucesso(
      res,
      201,
      "Borda cadastrada com sucesso.",
      await catalogoService.criarBorda(bordaSchema.parse(req.body)),
    );
  atualizarBorda: RequestHandler = async (req, res) =>
    sucesso(
      res,
      200,
      "Borda atualizada com sucesso.",
      await catalogoService.atualizarBorda(
        validarId(req.params.id),
        bordaSchema.parse(req.body),
      ),
    );
  removerBorda: RequestHandler = async (req, res) => {
    await catalogoService.removerBorda(validarId(req.params.id));
    return sucesso(res, 200, "Borda removida com sucesso.", null);
  };
}
export default new CatalogoController();
