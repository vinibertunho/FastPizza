import type { Response } from "express";

export function sucesso<T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T,
) {
  return res
    .status(statusCode)
    .json({ success: true, statusCode, message, data });
}
