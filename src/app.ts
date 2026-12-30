import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import path from "node:path";
import routes from "./routes";
import errorMiddleware from "./middlewares/errorMiddleware";
import AppError from "./errors/AppError";
import { sucesso } from "./utils/apiResponse";

const app = express();
const origins = process.env.CORS_ORIGIN?.split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
function isLocalViteOrigin(origin: string) {
  try {
    const url = new URL(origin);
    const isLocalHost = url.hostname === "localhost" || url.hostname === "127.0.0.1";
    const port = Number(url.port);
    return url.protocol === "http:" && isLocalHost && port >= 5173 && port <= 5199;
  } catch {
    return false;
  }
}

app.use(
  cors({
    exposedHeaders: ["X-FastPizza-Session"],
    origin(origin, callback) {
      const permitido =
        !origin ||
        origins?.includes(origin) ||
        (process.env.NODE_ENV !== "production" && isLocalViteOrigin(origin));
      callback(null, Boolean(permitido));
    },
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (_req, res) =>
  sucesso(res, 200, "API FastPizza funcionando.", {
    status: "online",
    ...(app.locals.bordaMistaStatus ? { bordaMista: app.locals.bordaMistaStatus } : {}),
  }),
);
app.use("/api", routes);
app.use("/api/docs", express.static(path.resolve(process.cwd(), "docs", "swagger")));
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
