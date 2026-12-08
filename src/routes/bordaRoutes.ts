import { Router } from "express";
import controller from "../controllers/catalogoController";
import { autenticar, autorizar } from "../middlewares/authMiddleware";
const router = Router();
router.get("/", controller.bordas);
router.post("/", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), controller.criarBorda);
router.put("/:id", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), controller.atualizarBorda);
router.delete("/:id", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), controller.removerBorda);
export default router;
