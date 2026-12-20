import { Router } from "express";
import produtoRoutes from "./produtoRoutes";
import usuarioRoutes from "./usuarioRoutes";
import categoriaRoutes from "./categoriaRoutes";
import bordaRoutes from "./bordaRoutes";
import pedidoRoutes from "./pedidoRoutes";
import adminRoutes from "./adminRoutes";
import rodizioRoutes from "./rodizioRoutes";
import enderecoRoutes from "./enderecoRoutes";
import caixaRoutes from "./caixaRoutes";
import adicionalRoutes from "./adicionalRoutes";

const router = Router();

router.use("/produtos", produtoRoutes);
router.use("/usuarios", usuarioRoutes);
router.use("/categorias", categoriaRoutes);
router.use("/bordas", bordaRoutes);
router.use("/pedidos", pedidoRoutes);
router.use("/admin", adminRoutes);
router.use("/rodizio", rodizioRoutes);
router.use("/enderecos", enderecoRoutes);
router.use("/caixa", caixaRoutes);
router.use("/adicionais", adicionalRoutes);

export default router;
