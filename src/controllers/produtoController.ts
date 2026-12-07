import { Request, Response } from "express";
import produtoService from "../services/produtoService";

class ProdutoController {

    async listar(req: Request, res: Response) {
        try {
            const produtos = await produtoService.listar();

            return res.status(200).json(produtos);

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                message: "Erro ao listar produtos"
            });
        }
    }

    async buscarPorId(req: Request, res: Response) {
        try {
            const id = Number(req.params.id);

            if (!Number.isSafeInteger(id) || id <= 0) {
                return res.status(400).json({
                    message: "ID inválido"
                });
            }

            const produto = await produtoService.buscarPorId(id);

            if (!produto) {
                return res.status(404).json({
                    message: "Produto não encontrado"
                });
            }

            return res.status(200).json(produto);

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                message: "Erro ao buscar produto"
            });
        }
    }

    async buscarPorCategoria(req: Request, res: Response) {
        try {
            const categoriaId = Number(req.params.categoriaId);

            if (!Number.isSafeInteger(categoriaId) || categoriaId <= 0) {
                return res.status(400).json({
                    message: "Categoria inválida"
                });
            }

            const produtos =
                await produtoService.buscarPorCategoria(categoriaId);

            return res.status(200).json(produtos);

        } catch (error) {
            console.error(error);

            return res.status(500).json({
                message: "Erro ao buscar categoria"
            });
        }
    }
}

export default new ProdutoController();