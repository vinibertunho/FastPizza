import { Router } from "express";
import produtoController from "../controllers/produtoController";
import { autenticar, autorizar } from "../middlewares/authMiddleware";

const router = Router();

router.get("/", produtoController.listar);
router.get("/gerenciamento", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), produtoController.listarGerenciamento);
router.post("/", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), produtoController.criar);

router.get(
    "/categoria/:categoriaId",
    produtoController.buscarPorCategoria
);

router.get("/gerenciamento/:id", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), produtoController.buscarPorIdAdmin);
router.patch("/:id/disponibilidade", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), produtoController.alterarDisponibilidade);
router.get("/:id", produtoController.buscarPorId);
router.put("/:id", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), produtoController.atualizar);
router.delete("/:id", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), produtoController.remover);

export default router;
