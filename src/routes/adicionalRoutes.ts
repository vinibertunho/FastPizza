import { Router } from "express";
import prisma from "../database/prisma";
import { sucesso } from "../utils/apiResponse";
import { adicionaisDisponiveis } from "../services/adicionalSchemaService";

const router = Router();
router.get("/", async (_req, res) => sucesso(res, 200, "Adicionais consultados com sucesso.",
  await adicionaisDisponiveis()
    ? await prisma.adicional.findMany({ where: { disponivel: true }, orderBy: { nome: "asc" } })
    : []));
export default router;
