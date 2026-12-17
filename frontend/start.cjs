// Na hospedagem, o Next usa a porta fornecida pelo servidor.
const production = process.env.NODE_ENV === "production" || Boolean(process.env.PORT);
process.argv = [process.execPath, require.resolve("next/dist/bin/next"),
  ...(production ? ["start"] : ["dev", "-H", "0.0.0.0", "-p", "5173"])];
require("next/dist/bin/next");
