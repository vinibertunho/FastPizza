import { Router } from "express";
import controller from "../controllers/catalogoController";
import { autenticar, autorizar } from "../middlewares/authMiddleware";
const router = Router();
router.get("/", controller.categorias);
router.post("/", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), controller.criarCategoria);
router.put("/:id", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), controller.atualizarCategoria);
router.delete("/:id", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), controller.removerCategoria);
export default router;
