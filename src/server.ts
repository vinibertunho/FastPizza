import app from "./app";
import { spawn } from "node:child_process";
import path from "node:path";

// A migração não deve impedir a API de iniciar se a hospedagem falhar.
app.locals.bordaMistaStatus = "verificando";
const migration = spawn(process.execPath, [path.resolve(process.cwd(), "scripts", "migrate-neon.cjs")], {
  stdio: "inherit",
  env: process.env,
});
migration.on("error", () => {
  app.locals.bordaMistaStatus = "pendente";
  console.error("Não foi possível iniciar a verificação da migração.");
});
migration.on("exit", (code) => {
  if (code === 0 && process.env.DATABASE_URL && /\.neon\.tech$/i.test(new URL(process.env.DATABASE_URL).hostname)) {
    app.locals.bordaMistaStatus = "pronta";
  } else {
    app.locals.bordaMistaStatus = "pendente";
    if (code !== 0) console.error("A migração da borda mista precisa de revisão.");
  }
});

const PORT = Number(process.env.PORT || 3001);
app.listen(PORT, () => {
  console.log(`API FastPizza iniciada em http://localhost:${PORT}`);
});
