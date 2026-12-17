import { Router } from "express";
import controller from "../controllers/enderecoController";
import { autenticar, autorizar } from "../middlewares/authMiddleware";
import { limitarRequisicoes } from "../middlewares/rateLimit";

const router = Router();

router.use(autenticar, autorizar("CLIENTE"));
router.get("/cep/:cep", limitarRequisicoes(60, 60 * 1000, "CEP_RATE_LIMIT"), controller.consultarCep);
router.get("/", controller.listar);
router.post("/", controller.criar);
router.get("/:id", controller.buscarPorId);
router.patch("/:id", controller.atualizar);
router.delete("/:id", controller.remover);

export default router;
