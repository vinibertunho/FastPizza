import { Router } from "express";
import controller from "../controllers/caixaController";
import { autenticar, autorizar } from "../middlewares/authMiddleware";

const router = Router();
router.use(autenticar, autorizar("SUPER_ADMIN", "GERENTE", "ATENDENTE"));
router.get("/pendentes", controller.pendentes);
router.get("/fechamentos", controller.listar);
router.post("/fechamentos", controller.fechar);
router.get("/fechamentos/:id", controller.buscar);

export default router;
