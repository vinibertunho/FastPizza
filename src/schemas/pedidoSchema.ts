import { z } from "zod";
import { cepSchema } from "./enderecoSchema";
import { dataIsoValida } from "../utils/dataLocal";

const itemPedidoSchema = z.object({
  varianteId: z.number().int().positive().optional(),
  saboresVarianteIds: z.array(z.number().int().positive()).min(2).max(3).optional(),
  bordaId: z.number().int().positive().optional(),
  bordaSecundariaId: z.number().int().positive().optional(),
  adicionais: z.array(z.object({
    adicionalId: z.number().int().positive(),
    cobertura: z.enum(["MEIA", "INTEIRA"]),
  }).strict()).max(18).optional(),
  quantidade: z.number().int().min(1).max(50),
  observacao: z.string().trim().max(300).optional(),
}).strict().superRefine((item, ctx) => {
  if (item.adicionais && new Set(item.adicionais.map(a => a.adicionalId)).size !== item.adicionais.length) {
    ctx.addIssue({ code: "custom", path: ["adicionais"], message: "Escolha cada adicional uma única vez por pizza." });
  }
  if (item.bordaSecundariaId !== undefined && (item.bordaId === undefined || item.bordaId === item.bordaSecundariaId)) {
    ctx.addIssue({ code: "custom", path: ["bordaSecundariaId"], message: "Escolha duas bordas diferentes para a borda mista." });
  }
  const temVarianteUnica = item.varianteId !== undefined;
  const temMultiplosSabores = item.saboresVarianteIds !== undefined;
  if (temVarianteUnica === temMultiplosSabores) {
    ctx.addIssue({ code: "custom", path: ["varianteId"], message: "Informe uma variante ou dois ou três sabores." });
  }
  const saboresVarianteIds = item.saboresVarianteIds;
  if (saboresVarianteIds && new Set(saboresVarianteIds).size !== saboresVarianteIds.length) {
    ctx.addIssue({ code: "custom", path: ["saboresVarianteIds"], message: "Os sabores devem ser diferentes." });
  }
});

export const pedidoSchema = z
  .object({
    enderecoId: z.number().int().positive().optional(),
    cep: cepSchema.optional(),
    endereco: z.string().trim().min(2).max(200).optional(),
    numero: z.string().trim().max(30).optional(),
    complemento: z.string().trim().max(120).optional(),
    bairro: z.string().trim().max(120).optional(),
    cidade: z.string().trim().max(120).optional(),
    uf: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/).optional(),
    tipoEntrega: z.enum(["DELIVERY", "RETIRADA"]),
    pagamento: z.enum(["PIX", "CREDITO", "DEBITO", "DINHEIRO", "VALE_REFEICAO", "TESTE_SEM_PAGAMENTO"]),
    modoTeste: z.boolean().optional(),
    trocoPara: z.number().int().positive().max(2147483647).optional(),
    observacao: z.string().trim().max(500).optional(),
    itens: z.array(itemPedidoSchema).min(1).max(50),
  })
  .strict()
  .superRefine((pedido, ctx) => {
    if (pedido.trocoPara !== undefined && pedido.pagamento !== "DINHEIRO") {
      ctx.addIssue({ code: "custom", path: ["trocoPara"], message: "Troco só pode ser informado para pagamento em dinheiro." });
    }
    if (
      pedido.tipoEntrega === "DELIVERY" &&
      !pedido.enderecoId && (!pedido.endereco || !pedido.numero || !pedido.bairro)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endereco"],
        message: "Informe endereço, número e bairro para delivery.",
      });
    }
    if (pedido.tipoEntrega === "RETIRADA" && pedido.enderecoId !== undefined) {
      ctx.addIssue({ code: "custom", path: ["enderecoId"], message: "Retirada não deve informar um endereço de delivery." });
    }
  });

export const atualizarStatusSchema = z
  .object({
    status: z.enum([
      "CONFIRMADO",
      "EM_PREPARACAO",
      "PRONTO",
      "SAIU_PARA_ENTREGA",
      "ENTREGUE",
      "CANCELADO",
    ]),
  })
  .strict();

export const cancelarPedidoSchema = z.object({
  motivo: z.string().trim().min(3, "Informe o motivo do cancelamento.").max(300),
}).strict();

export const listarPedidosQuerySchema = z.object({
  dia: z.string().refine(dataIsoValida, "Informe uma data válida no formato AAAA-MM-DD.").optional(),
}).strict();
