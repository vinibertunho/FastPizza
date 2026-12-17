import app from "./app";
import { execFileSync } from "node:child_process";
import path from "node:path";

// A hospedagem pode iniciar o servidor diretamente, sem executar hooks do npm.
execFileSync(process.execPath, [path.resolve(process.cwd(), "scripts", "migrate-neon.cjs")], {
  stdio: "inherit",
  env: process.env,
});

const PORT = Number(process.env.PORT || 3001);
app.listen(PORT, () => {
  console.log(`API FastPizza iniciada em http://localhost:${PORT}`);
});
