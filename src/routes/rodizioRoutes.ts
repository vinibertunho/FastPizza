import { Router } from "express";
import adminController from "../controllers/adminController";
const router = Router();
router.get("/", adminController.rodizio);
export default router;
