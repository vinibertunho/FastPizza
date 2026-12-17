// O salão mantém o cadastro completo. Entrega e retirada usam o mesmo cardápio online.
const categoriasDoSalao = new Set(["DRINKS", "APERITIVOS", "CERVEJAS", "CHOPP", "CAFE", "SUCOS"]);

export function permitidoNoCardapioOnline(produto: { nome: string; categoria: { nome: string } }) {
  const categoria = produto.categoria.nome.trim().toLocaleUpperCase("pt-BR");
  const nome = produto.nome.trim().toLocaleLowerCase("pt-BR");
  if (categoria === "SERVICOS" && nome === "rolha") return false;
  return !categoriasDoSalao.has(categoria);
}
