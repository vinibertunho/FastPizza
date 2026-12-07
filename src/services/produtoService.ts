import prisma from "../database/prisma";

class ProdutoService {

    async listar() {
        const produtos = await prisma.produto.findMany({
            where: {
                disponivel: true
            },
            include: {
                categoria: true,
                variantes: true
            }
        });

        return produtos.sort((a, b) => {
            const codigoA = Number(a.codigo ?? Infinity);
            const codigoB = Number(b.codigo ?? Infinity);

            return codigoA - codigoB || a.id - b.id;
        });
    }

    async buscarPorId(id: number) {
        return await prisma.produto.findUnique({
            where: { id },
            include: {
                categoria: true,
                variantes: true
            }
        });
    }

    async buscarPorCategoria(categoriaId: number) {
        const produtos = await this.listar();

        return produtos.filter(
            produto => produto.categoriaId === categoriaId
        );
    }
}

export default new ProdutoService();