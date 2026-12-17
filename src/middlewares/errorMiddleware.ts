import type { ErrorRequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";
import AppError from "../errors/AppError";

const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      statusCode: error.statusCode,
      code: error.code,
      message: error.message,
    });
  }

  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      statusCode: 400,
      code: "VALIDATION_ERROR",
      message: "Verifique os dados informados.",
      data: error.issues.map(({ path, message }) => ({
        campo: path.join("."),
        mensagem: message,
      })),
    });
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    const target = error.meta?.target;
    const camposUnicos = (Array.isArray(target) ? target.join(" ") : String(target ?? "")).toLocaleLowerCase("pt-BR");
    if (camposUnicos.includes("email")) {
      return res.status(409).json({
        success: false,
        statusCode: 409,
        code: "EMAIL_ALREADY_REGISTERED",
        message: "Este e-mail já está cadastrado. Entre na sua conta ou use outro e-mail.",
      });
    }
    if (camposUnicos.includes("telefone")) {
      return res.status(409).json({
        success: false,
        statusCode: 409,
        code: "PHONE_ALREADY_REGISTERED",
        message: "Este telefone já está vinculado a uma conta. Confira o número ou entre em contato com a pizzaria.",
      });
    }
    return res.status(409).json({
      success: false,
      statusCode: 409,
      code: "DUPLICATE_RECORD",
      message: "Já existe um registro com esses dados.",
    });
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2003"
  ) {
    return res
      .status(409)
      .json({
        success: false,
        statusCode: 409,
        code: "RELATED_RECORD_EXISTS",
        message:
          "Não é possível concluir a operação porque existem registros relacionados.",
      });
  }

  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  ) {
    return res
      .status(404)
      .json({
        success: false,
        statusCode: 404,
        code: "RECORD_NOT_FOUND",
        message: "O registro solicitado não foi encontrado.",
      });
  }

  if (error?.type === "entity.parse.failed" || error?.type === "entity.too.large") {
    const statusCode = error.type === "entity.too.large" ? 413 : 400;
    return res.status(statusCode).json({
      success: false, statusCode, code: "INVALID_BODY", message: "Corpo da requisição inválido ou muito grande.",
    });
  }
  // Mensagens e stacks podem conter consultas, senhas ou dados pessoais.
  console.error("Erro interno da API.", { tipo: error instanceof Error ? error.name : "UnknownError" });
  return res.status(500).json({
    success: false,
    statusCode: 500,
    code: "INTERNAL_ERROR",
    message: "Não foi possível concluir a operação.",
  });
};

export default errorMiddleware;
