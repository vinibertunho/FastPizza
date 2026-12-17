
import "dotenv/config";
import { PrismaClient, Perfil } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {

    console.log("[FastPizza] Iniciando cadastro de usuários...");

    const telefoneCliente = process.env.SEED_CLIENTE_TELEFONE?.trim();
    if (!telefoneCliente || telefoneCliente.length < 8) {
        throw new Error("Configure um telefone de teste em SEED_CLIENTE_TELEFONE no arquivo .env.");
    }

    const usuarios = [
        {
            nome: "Administrador FastPizza",
            email: "admin@fastpizza.com",
            perfil: Perfil.SUPER_ADMIN
        },
        {
            nome: "Gerente FastPizza",
            email: "gerente@fastpizza.com",
            perfil: Perfil.GERENTE
        },
        {
            nome: "Atendente FastPizza",
            email: "atendente@fastpizza.com",
            perfil: Perfil.ATENDENTE
        },
        {
            nome: "Cliente FastPizza",
            email: "cliente@fastpizza.com",
            perfil: Perfil.CLIENTE
        }
    ];

    for (const usuario of usuarios) {

        const existente = await prisma.usuario.findUnique({
            where: {
                email: usuario.email
            },
            include: { cliente: true }
        });

        if (existente) {
            if (usuario.perfil === Perfil.CLIENTE && !existente.cliente) {
                await prisma.cliente.create({
                    data: { nome: existente.nome, telefone: telefoneCliente, usuarioId: existente.id }
                });
            }
            console.log(`[INFO] Perfil já cadastrado: ${usuario.perfil}`);
            continue;
        }

        const senha = process.env[`SEED_PASSWORD_${usuario.perfil}`] ??
            (process.env.NODE_ENV !== "production" ? process.env.SEED_PASSWORD : undefined);
        if (!senha || senha.length < 12)
            throw new Error(`Configure SEED_PASSWORD_${usuario.perfil} com pelo menos 12 caracteres.`);
        const senhaHash = await bcrypt.hash(senha, 12);

        await prisma.usuario.create({
            data: {
                nome: usuario.nome,
                email: usuario.email,
                senha: senhaHash,
                perfil: usuario.perfil,
                ativo: true,
                ...(usuario.perfil === Perfil.CLIENTE
                    ? { cliente: { create: { nome: usuario.nome, telefone: telefoneCliente } } }
                    : {})
            }
        });

        console.log(
            `[SUCESSO] ${usuario.nome} - ${usuario.perfil}`
        );
    }

    console.log(
        "[FastPizza] Cadastro de usuários finalizado com sucesso!"
    );
}

main()
    .catch(() => {
        console.error("[ERRO] Falha ao cadastrar usuários. Confira a configuração e o acesso ao banco.");

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
