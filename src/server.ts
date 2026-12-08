import app from "./app";

const PORT = Number(process.env.PORT || 3001);
app.listen(PORT, () => {
  console.log(`API FastPizza iniciada em http://localhost:${PORT}`);
});
