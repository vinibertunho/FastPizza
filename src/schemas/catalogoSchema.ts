import { z } from "zod";

const variante = z.object({
  nome: z.string().trim().min(1).max(40),
  preco: z.number().int().nonnegative(),
});
export const produtoSchema = z
  .object({
    codigo: z.string().trim().max(30).nullable().optional(),
    nome: z.string().trim().min(1).max(160),
    descricao: z.string().trim().max(1000).nullable().optional(),
    ingredientes: z.array(z.string().trim().min(1).max(100)).default([]),
    imagem: z.url().nullable().optional(),
    disponivel: z.boolean().default(true),
    categoriaId: z.number().int().positive(),
    variantes: z.array(variante).min(1),
  })
  .strict();
export const categoriaSchema = z
  .object({ nome: z.string().trim().min(1).max(100) })
  .strict();
export const disponibilidadeProdutoSchema = z
  .object({ disponivel: z.boolean() })
  .strict();
export const bordaSchema = z
  .object({
    codigo: z.string().trim().max(30).nullable().optional(),
    nome: z.string().trim().min(1).max(100),
    preco: z.number().int().nonnegative(),
    disponivel: z.boolean().default(true),
  })
  .strict();
