import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import routes from "./routes";
import errorMiddleware from "./middlewares/errorMiddleware";
import AppError from "./errors/AppError";
import { sucesso } from "./utils/apiResponse";

const app = express();
const origins = process.env.CORS_ORIGIN?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(cors({ origin: origins?.length ? origins : false }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (_req, res) =>
  sucesso(res, 200, "API FastPizza funcionando.", { status: "online" }),
);
app.use("/api", routes);
app.use((req, _res, next) =>
  next(
    new AppError(
      404,
      "ROUTE_NOT_FOUND",
      "A rota solicitada não foi encontrada.",
    ),
  ),
);
app.use(errorMiddleware);

export default app;
