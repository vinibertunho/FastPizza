import { z } from "zod";

const senha = z
  .string()
  .min(8, "A senha deve ter ao menos 8 caracteres.")
  .max(72);
export const cadastroSchema = z
  .object({
    nome: z.string().trim().min(2).max(120),
    email: z
      .email()
      .trim()
      .transform((value) => value.toLowerCase()),
    senha,
    telefone: z.string().trim().min(8).max(20),
  })
  .strict();
export const loginSchema = z
  .object({
    email: z
      .email()
      .trim()
      .transform((value) => value.toLowerCase()),
    senha: z.string().min(1).max(72),
  })
  .strict();
export const administradorSchema = cadastroSchema
  .omit({ telefone: true })
  .extend({
    perfil: z.enum(["SUPER_ADMIN", "GERENTE", "ATENDENTE", "COZINHA"]),
  });
export const atualizarUsuarioSchema = z
  .object({
    nome: z.string().trim().min(2).max(120).optional(),
    email: z
      .email()
      .trim()
      .transform((value) => value.toLowerCase())
      .optional(),
    senha: senha.optional(),
    telefone: z.string().trim().min(8).max(20).optional(),
    perfil: z
      .enum(["SUPER_ADMIN", "GERENTE", "ATENDENTE", "COZINHA", "CLIENTE"])
      .optional(),
    ativo: z.boolean().optional(),
  })
  .strict()
  .refine(
    (dados) => Object.keys(dados).length > 0,
    "Informe ao menos um campo para atualização.",
  );
