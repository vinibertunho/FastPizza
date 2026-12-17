import type { RequestHandler } from "express";
import AppError from "../errors/AppError";
import caixaService from "../services/caixaService";
import { criarFechamentoSchema } from "../schemas/caixaSchema";
import { sucesso } from "../utils/apiResponse";

function idFechamento(value: unknown) {
  const id = Number(Array.isArray(value) ? value[0] : value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new AppError(400, "INVALID_ID", "O identificador do fechamento é inválido.");
  return id;
}

class CaixaController {
  pendentes: RequestHandler = async (_req, res) => sucesso(res, 200, "Pedidos disponíveis para conferência consultados.", await caixaService.listarPendentes());
  listar: RequestHandler = async (_req, res) => sucesso(res, 200, "Histórico de fechamentos consultado.", await caixaService.listarFechamentos());
  buscar: RequestHandler = async (req, res) => sucesso(res, 200, "Fechamento consultado.", await caixaService.buscarFechamento(idFechamento(req.params.id)));
  fechar: RequestHandler = async (req, res) => {
    criarFechamentoSchema.parse(req.body ?? {});
    return sucesso(res, 201, "Caixa fechado e relatório preparado para impressão.", await caixaService.fechar(req.usuario!.id));
  };
}

export default new CaixaController();
