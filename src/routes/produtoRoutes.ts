import { Router } from "express";
import produtoController from "../controllers/produtoController";

const router = Router();

router.get("/", produtoController.listar);

router.get(
    "/categoria/:categoriaId",
    produtoController.buscarPorCategoria
);

router.get("/:id", produtoController.buscarPorId);

export default router;