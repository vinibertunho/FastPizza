import { z } from "zod";

const cep = z.string().trim()
  .regex(/^(?:\d{8}|\d{5}-\d{3})$/, "Informe o CEP no formato 00000000 ou 00000-000.")
  .transform((value) => value.replace("-", ""));

export const consultarCepSchema = z.object({ cep });

export const criarEnderecoSchema = z.object({
  apelido: z.string().trim().min(1).max(60).optional(),
  cep,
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
