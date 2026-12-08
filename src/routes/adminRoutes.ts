import { Router } from "express";
import adminController from "../controllers/adminController";
import { autenticar, autorizar } from "../middlewares/authMiddleware";
const router = Router();
router.get("/dashboard", autenticar, autorizar("SUPER_ADMIN", "GERENTE"), adminController.dashboard);
export default router;
