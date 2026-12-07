import dotenv from "dotenv";

dotenv.config();

import express from "express";
import cors from "cors";
import routes from "./routes";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Porta do servidor
const PORT = Number(process.env.PORT || 3001);

// Rota principal
app.get("/", (req, res) => {
    res.status(200).json({
        message: "API FastPizza funcionando!"
    });
});

// Rotas da API
app.use("/api", routes);

// Tratamento de rotas inexistentes
app.use((req, res) => {
    res.status(404).json({
        message: "Rota não encontrada"
    });
});

// Inicialização do servidor
app.listen(PORT, () => {
    console.log("==================================");
    console.log("API FastPizza iniciada!");
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    console.log("==================================");
});