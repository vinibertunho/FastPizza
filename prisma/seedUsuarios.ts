
import "dotenv/config";
import { PrismaClient, Perfil } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {

    console.log("[FastPizza] Iniciando cadastro de usuários...");

    const senha = process.env.SEED_PASSWORD;

    if (!senha || senha.length < 8) {
        throw new Error("Configure a SEED_PASSWORD no arquivo .env.");
    }

    const senhaHash = await bcrypt.hash(senha, 12);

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
            nome: "Cozinha FastPizza",
            email: "cozinha@fastpizza.com",
            perfil: Perfil.COZINHA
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
            }
        });

        if (existente) {
            console.log(
                `[INFO] Usuário já cadastrado: ${usuario.email}`
            );
            continue;
        }

        await prisma.usuario.create({
            data: {
                nome: usuario.nome,
                email: usuario.email,
                senha: senhaHash,
                perfil: usuario.perfil,
                ativo: true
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
    .catch((error) => {
        console.error(
            "[ERRO] Falha ao cadastrar os usuários:",
            error
        );

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
