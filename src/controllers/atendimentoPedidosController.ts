import type { RequestHandler } from "express";
import { z } from "zod";
import atendimento from "../services/atendimentoPedidosService";
import { sucesso } from "../utils/apiResponse";

const configuracaoSchema = z.object({ aceitarAutomatico: z.boolean().optional(), lojaAberta: z.boolean().optional() })
  .strict()
  .refine(dados => dados.aceitarAutomatico !== undefined || dados.lojaAberta !== undefined, {
    message: "Informe uma configuração para atualizar.",
  });
const conclusaoSchema = z.object({ pedidoId: z.number().int().positive(), reservaToken: z.string().uuid() }).strict();

export const consultarLoja: RequestHandler = async (_req, res) =>
  sucesso(res, 200, "Disponibilidade da loja consultada.", { lojaAberta: (await atendimento.consultarConfiguracao()).lojaAberta });

export const consultarAtendimento: RequestHandler = async (_req, res) =>
  sucesso(res, 200, "Configuração consultada.", await atendimento.consultarConfiguracao());

export const alterarAtendimento: RequestHandler = async (req, res) => {
  const dados = configuracaoSchema.parse(req.body);
  const atualizacao = {
    ...(dados.aceitarAutomatico === undefined ? {} : { aceitarAutomatico: dados.aceitarAutomatico }),
    ...(dados.lojaAberta === undefined ? {} : { lojaAberta: dados.lojaAberta }),
  };
  return sucesso(res, 200, "Configuração de atendimento atualizada.", await atendimento.alterarConfiguracao(atualizacao));
};

export const reservarImpressao: RequestHandler = async (_req, res) =>
  sucesso(res, 200, "Fila de impressão consultada.", await atendimento.reservarImpressao());

export const concluirImpressao: RequestHandler = async (req, res) => {
  const { pedidoId, reservaToken } = conclusaoSchema.parse(req.body);
  return sucesso(res, 200, "Impressão encaminhada ao navegador.", await atendimento.concluirImpressao(pedidoId, reservaToken));
};
