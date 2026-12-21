import type { RequestHandler } from "express";
import { z } from "zod";
import atendimento from "../services/atendimentoPedidosService";
import { sucesso } from "../utils/apiResponse";

const configuracaoSchema = z.object({ aceitarAutomatico: z.boolean() }).strict();
const conclusaoSchema = z.object({ pedidoId: z.number().int().positive(), reservaToken: z.string().uuid() }).strict();

export const consultarAtendimento: RequestHandler = async (_req, res) =>
  sucesso(res, 200, "Configuração consultada.", await atendimento.consultarConfiguracao());

export const alterarAtendimento: RequestHandler = async (req, res) => {
  const { aceitarAutomatico } = configuracaoSchema.parse(req.body);
  return sucesso(res, 200, "Modo de atendimento atualizado.", await atendimento.alterarConfiguracao(aceitarAutomatico));
};

export const reservarImpressao: RequestHandler = async (_req, res) =>
  sucesso(res, 200, "Fila de impressão consultada.", await atendimento.reservarImpressao());

export const concluirImpressao: RequestHandler = async (req, res) => {
  const { pedidoId, reservaToken } = conclusaoSchema.parse(req.body);
  return sucesso(res, 200, "Impressão encaminhada ao navegador.", await atendimento.concluirImpressao(pedidoId, reservaToken));
};
