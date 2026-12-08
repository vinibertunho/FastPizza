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

  console.error("Erro interno da API:", error);
  return res.status(500).json({
    success: false,
    statusCode: 500,
    code: "INTERNAL_ERROR",
    message: "Não foi possível concluir a operação.",
  });
};

export default errorMiddleware;
