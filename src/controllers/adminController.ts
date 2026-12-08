import type { RequestHandler } from "express";
import adminService from "../services/adminService";
import { sucesso } from "../utils/apiResponse";

class AdminController {
  dashboard: RequestHandler = async (_req, res) =>
    sucesso(
      res,
      200,
      "Resumo administrativo consultado com sucesso.",
      await adminService.dashboard(),
    );
  rodizio: RequestHandler = async (_req, res) =>
    sucesso(
      res,
      200,
      "Informações do rodízio consultadas com sucesso.",
      await adminService.rodizio(),
    );
}
export default new AdminController();
