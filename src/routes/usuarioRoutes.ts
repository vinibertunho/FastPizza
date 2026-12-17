import { Router } from "express";
import usuarioController from "../controllers/usuarioController";
import { autenticar, autorizar } from "../middlewares/authMiddleware";
import { limitarTentativasLogin } from "../middlewares/loginRateLimit";
import { limitarRequisicoes } from "../middlewares/rateLimit";

const router = Router();
router.post("/cadastro", limitarRequisicoes(15, 15 * 60 * 1000, "REGISTRATION_RATE_LIMIT"), usuarioController.cadastrar);
router.post("/login", limitarTentativasLogin, usuarioController.login);
router.get("/me", autenticar, usuarioController.me);
router.get("/", autenticar, autorizar("SUPER_ADMIN"), usuarioController.listar);
router.post("/administradores", autenticar, autorizar("SUPER_ADMIN"), usuarioController.criarAdministrador);
router.get("/:id", autenticar, autorizar("SUPER_ADMIN"), usuarioController.obterPorId);
router.patch("/:id", autenticar, autorizar("SUPER_ADMIN"), usuarioController.atualizar);
router.delete("/:id", autenticar, autorizar("SUPER_ADMIN"), usuarioController.excluir);

export default router;
