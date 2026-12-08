import type { RequestHandler } from "express";
import enderecoService from "../services/enderecoService";
import { atualizarEnderecoSchema, consultarCepSchema, criarEnderecoSchema } from "../schemas/enderecoSchema";
import { sucesso } from "../utils/apiResponse";
import AppError from "../errors/AppError";

function validarId(value: unknown) {
  const id = Number(Array.isArray(value) ? value[0] : value);
  if (!Number.isSafeInteger(id) || id <= 0) throw new AppError(400, "INVALID_ID", "O identificador do endereço é inválido.");
  return id;
}

class EnderecoController {
  consultarCep: RequestHandler = async (req, res) => {
    const { cep } = consultarCepSchema.parse({ cep: req.params.cep });
    return sucesso(res, 200, "CEP consultado com sucesso.", await enderecoService.consultarCep(cep));
  };

  listar: RequestHandler = async (req, res) =>
    sucesso(res, 200, "Endereços consultados com sucesso.", await enderecoService.listar(req.usuario!.id));

  buscarPorId: RequestHandler = async (req, res) =>
    sucesso(res, 200, "Endereço consultado com sucesso.", await enderecoService.buscarPorId(req.usuario!.id, validarId(req.params.id)));

  criar: RequestHandler = async (req, res) =>
    sucesso(res, 201, "Endereço cadastrado com sucesso.", await enderecoService.criar(req.usuario!.id, criarEnderecoSchema.parse(req.body)));

  atualizar: RequestHandler = async (req, res) =>
    sucesso(res, 200, "Endereço atualizado com sucesso.", await enderecoService.atualizar(req.usuario!.id, validarId(req.params.id), atualizarEnderecoSchema.parse(req.body)));

  remover: RequestHandler = async (req, res) => {
    await enderecoService.remover(req.usuario!.id, validarId(req.params.id));
    return sucesso(res, 200, "Endereço removido com sucesso.", null);
  };
}

export default new EnderecoController();
