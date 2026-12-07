import { Router } from "express";
import produtoRoutes from "./produtoRoutes";

const router = Router();

router.use("/produtos", produtoRoutes);

export default router;