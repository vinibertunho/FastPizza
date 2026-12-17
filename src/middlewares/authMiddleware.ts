import type { RequestHandler } from "express";
import AppError from "../errors/AppError";
import { sessaoValida, verificarToken } from "../utils/jwt";
import prisma from "../database/prisma";

export const autenticar: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer "))
    return next(
      new AppError(401, "AUTHENTICATION_REQUIRED", "Autenticação necessária."),
    );
  try {
    const tokenUser = verificarToken(header.slice(7));
    const usuario = await prisma.usuario.findUnique({
      where: { id: tokenUser.id },
      select: { perfil: true, ativo: true, senha: true },
    });
    if (!usuario || !usuario.ativo || !sessaoValida(tokenUser.sessao, usuario.senha))
      throw new AppError(
        401,
        "INVALID_TOKEN",
        "A sessão é inválida ou expirou.",
      );
    req.usuario = { id: tokenUser.id, perfil: usuario.perfil };
    return next();
  } catch (error) {
    return next(error);
  }
};

export function autorizar(...perfis: string[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.usuario)
      return next(
        new AppError(
          401,
          "AUTHENTICATION_REQUIRED",
          "Autenticação necessária.",
        ),
      );
    if (!perfis.includes(req.usuario.perfil))
      return next(
        new AppError(
          403,
          "FORBIDDEN",
          "Você não tem permissão para esta operação.",
        ),
      );
    return next();
  };
}
