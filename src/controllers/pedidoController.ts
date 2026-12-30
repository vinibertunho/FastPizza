import type { RequestHandler } from "express";
import pedidoService from "../services/pedidoService";
import { atualizarStatusSchema, cancelarPedidoSchema, listarPedidosQuerySchema, pedidoSchema } from "../schemas/pedidoSchema";
import { sucesso } from "../utils/apiResponse";
import AppError from "../errors/AppError";

function idPedido(value: unknown) {
  const id = Number(Array.isArray(value) ? value[0] : value);
  if (!Number.isSafeInteger(id) || id <= 0)
    throw new AppError(
      400,
      "INVALID_ID",
      "O identificador do pedido é inválido.",
    );
  return id;
}

class PedidoController {
  cancelar: RequestHandler = async (req, res) => {
    const { motivo } = cancelarPedidoSchema.parse(req.body);
    return sucesso(res, 200, "Pedido cancelado.", await pedidoService.cancelarDoCliente(req.usuario!.id, idPedido(req.params.id), motivo));
  };
  cotar: RequestHandler = async (req, res) =>
    sucesso(res, 200, "Cotação calculada com sucesso.", await pedidoService.cotar(req.usuario!.id, pedidoSchema.parse(req.body)));
  criar: RequestHandler = async (req, res) =>
    sucesso(
      res,
      201,
      "Pedido registrado com sucesso.",
      await pedidoService.criar(req.usuario!.id, pedidoSchema.parse(req.body)),
    );
  meus: RequestHandler = async (req, res) =>
    sucesso(
      res,
      200,
      "Seus pedidos foram consultados com sucesso.",
      await pedidoService.listarDoCliente(req.usuario!.id),
    );
  listar: RequestHandler = async (req, res) => {
    const { dia } = listarPedidosQuerySchema.parse(req.query);
    return sucesso(res, 200, "Pedidos consultados com sucesso.", await pedidoService.listarTodos(dia));
  };
  atualizarStatus: RequestHandler = async (req, res) => {
    const { status } = atualizarStatusSchema.parse(req.body);
    return sucesso(
      res,
      200,
      "Status do pedido atualizado com sucesso.",
      await pedidoService.atualizarStatus(
        idPedido(req.params.id),
        status,
        req.usuario!.perfil,
      ),
    );
  };
}
export default new PedidoController();
