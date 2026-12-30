import type { RequestHandler } from "express";
import {
  cadastroSchema,
  loginSchema,
  administradorSchema,
  atualizarUsuarioSchema,
} from "../schemas/usuarioSchema";
import usuarioService from "../services/usuarioService";
import { sucesso } from "../utils/apiResponse";
import AppError from "../errors/AppError";

function validarId(value: unknown) {
  const id = Number(Array.isArray(value) ? value[0] : value);
  if (!Number.isSafeInteger(id) || id <= 0)
    throw new AppError(
      400,
      "INVALID_ID",
      "O identificador do usuário é inválido.",
    );
  return id;
}

class UsuarioController {
  cadastrar: RequestHandler = async (req, res) => {
    const dados = cadastroSchema.parse(req.body);
    const usuario = await usuarioService.cadastrarCliente(dados);
    return sucesso(res, 201, "Cadastro realizado com sucesso.", usuario);
  };

  login: RequestHandler = async (req, res) => {
    const dados = loginSchema.parse(req.body);
    res.setHeader("Cache-Control", "no-store");
    return sucesso(
      res,
      200,
      "Login realizado com sucesso.",
      await usuarioService.login(dados),
    );
  };

  me: RequestHandler = async (req, res) => {
    return sucesso(
      res,
      200,
      "Perfil consultado com sucesso.",
      await usuarioService.obterPorId(req.usuario!.id),
    );
  };

  listar: RequestHandler = async (_req, res) => {
    return sucesso(
      res,
      200,
      "Usuários consultados com sucesso.",
      await usuarioService.listar(),
    );
  };

  obterPorId: RequestHandler = async (req, res) => {
    return sucesso(
      res,
      200,
      "Usuário consultado com sucesso.",
      await usuarioService.obterPorId(validarId(req.params.id)),
    );
  };

  criarAdministrador: RequestHandler = async (req, res) => {
    const dados = administradorSchema.parse(req.body);
    return sucesso(
      res,
      201,
      "Administrador cadastrado com sucesso.",
      await usuarioService.criarAdministrador(dados),
    );
  };

  atualizar: RequestHandler = async (req, res) => {
    const dados = atualizarUsuarioSchema.parse(req.body);
    return sucesso(
      res,
      200,
      "Usuário atualizado com sucesso.",
      await usuarioService.atualizar(
        validarId(req.params.id),
        dados,
        req.usuario!.id,
      ),
    );
  };

  excluir: RequestHandler = async (req, res) => {
    return sucesso(
      res,
      200,
      "Usuário desativado com sucesso.",
      await usuarioService.desativar(validarId(req.params.id), req.usuario!.id),
    );
  };
}

export default new UsuarioController();
