import { z } from "zod";

export const cepSchema = z.string().trim()
  .regex(/^[0-9\s\p{Pd}]+$/u, "Informe um CEP com 8 dígitos.")
  .transform((value) => value.replace(/[\s\p{Pd}]/gu, ""))
  .pipe(z.string().regex(/^\d{8}$/, "Informe um CEP com 8 dígitos, com ou sem hífen."));

const cep = cepSchema;
const cepEndereco = z.preprocess(
  value => typeof value === "string" && !value.trim() ? null : value,
  cep.nullable(),
).optional();

export const consultarCepSchema = z.object({ cep });

export const criarEnderecoSchema = z.object({
  apelido: z.string().trim().min(1).max(60).optional(),
  cep: cepEndereco,
  logradouro: z.string().trim().min(2).max(200),
  numero: z.string().trim().min(1).max(30),
  complemento: z.string().trim().max(120).optional(),
  bairro: z.string().trim().min(2).max(120),
  cidade: z.string().trim().min(2).max(120),
  uf: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/),
  principal: z.boolean().optional(),
}).strict();

export const atualizarEnderecoSchema = criarEnderecoSchema.partial().strict()
  .refine((dados) => Object.keys(dados).length > 0, "Informe ao menos um campo para atualização.");
