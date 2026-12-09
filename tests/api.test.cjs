const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../dist/src/app.js").default;
const { pedidoSchema } = require("../dist/src/schemas/pedidoSchema.js");
const { cadastroSchema } = require("../dist/src/schemas/usuarioSchema.js");
const Usuario = require("../dist/src/models/Usuario.js").default;
const Produto = require("../dist/src/models/Produto.js").default;
const bcrypt = require("bcryptjs");
const { createServer } = require("node:http");
const Endereco = require("../dist/src/models/Endereco.js").default;
const ItemPedido = require("../dist/src/models/ItemPedido.js").default;
const { ViaCepService } = require("../dist/src/services/viacepService.js");
const { atualizarEnderecoSchema, criarEnderecoSchema } = require("../dist/src/schemas/enderecoSchema.js");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test("health endpoint returns the standard success envelope", async () => {
  const response = await fetch(baseUrl);
  const body = await response.json();
  assert.equal(response.status, 200);
  assert.equal(body.success, true);
  assert.equal(body.data.status, "online");
});

test("unknown route returns a standard 404 without internal details", async () => {
  const response = await fetch(`${baseUrl}/not-found`);
  const body = await response.json();
  assert.equal(response.status, 404);
  assert.equal(body.code, "ROUTE_NOT_FOUND");
  assert.equal(typeof body.message, "string");
  assert.equal("stack" in body, false);
});

test("Swagger UI and OpenAPI contract are served locally", async () => {
  const uiResponse = await fetch(`${baseUrl}/api/docs/`);
  const ui = await uiResponse.text();
  assert.equal(uiResponse.status, 200);
  assert.match(ui, /swagger-ui-bundle\.js/);

  const specResponse = await fetch(`${baseUrl}/api/docs/openapi.json`);
  const spec = await specResponse.json();
  assert.equal(specResponse.status, 200);
  assert.equal(spec.openapi, "3.0.3");
  assert.ok(spec.paths["/api/usuarios/login"]);
  assert.ok(spec.paths["/api/pedidos"]);
});

test("public registration rejects invalid data before database access", async () => {
  const response = await fetch(`${baseUrl}/api/usuarios/cadastro`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ nome: "X", email: "invalido", senha: "123" }),
  });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.code, "VALIDATION_ERROR");
});

test("profile endpoint requires authentication", async () => {
  const response = await fetch(`${baseUrl}/api/usuarios/me`);
  const body = await response.json();
  assert.equal(response.status, 401);
  assert.equal(body.code, "AUTHENTICATION_REQUIRED");
});

test("ViaCEP lookup is limited to authenticated customer accounts", async () => {
  const response = await fetch(`${baseUrl}/api/enderecos/cep/01001000`);
  const body = await response.json();
  assert.equal(response.status, 401);
  assert.equal(body.code, "AUTHENTICATION_REQUIRED");
});

test("public customer registration cannot choose an administrative role", () => {
  const result = cadastroSchema.safeParse({ nome: "Cliente", email: "cliente@example.com", senha: "senha-forte-123", telefone: "11999999999", perfil: "SUPER_ADMIN" });
  assert.equal(result.success, false);
});

test("order input cannot supply a client-calculated total", () => {
  const result = pedidoSchema.safeParse({ tipoEntrega: "RETIRADA", pagamento: "PIX", itens: [{ varianteId: 1, quantidade: 1 }], total: 1 });
  assert.equal(result.success, false);
});

test("order accepts exactly three distinct pizza flavors and rejects mixed formats", () => {
  const { pedidoSchema } = require("../dist/src/schemas/pedidoSchema.js");
  const pedido = (item) => ({ tipoEntrega: "RETIRADA", pagamento: "PIX", itens: [item] });
  assert.equal(pedidoSchema.safeParse(pedido({ saboresVarianteIds: [10, 20, 30], quantidade: 1 })).success, true);
  assert.equal(pedidoSchema.safeParse(pedido({ saboresVarianteIds: [10, 20], quantidade: 1 })).success, false);
  assert.equal(pedidoSchema.safeParse(pedido({ saboresVarianteIds: [10, 10, 30], quantidade: 1 })).success, false);
  assert.equal(pedidoSchema.safeParse(pedido({ varianteId: 10, saboresVarianteIds: [10, 20, 30], quantidade: 1 })).success, false);
});

test("three-flavor pizza charges the rounded mean and adds the border once", () => {
  const precoUnitario = ItemPedido.calcularPrecoTresSabores([4300, 5500, 6200]);
  const linha = new ItemPedido(2, precoUnitario, 800);
  assert.equal(precoUnitario, 5333);
  assert.equal(linha.subtotal, 12266);
  assert.equal(ItemPedido.calcularPrecoTresSabores([1, 1, 3]), 2);
});

test("three-flavor pizza requires three pizza variants of the same size", () => {
  const variantes = [10, 20, 30].map((id) => ({ id, nome: "GRANDE", produto: { categoria: { nome: "PIZZAS_SALGADAS" } } }));
  assert.doesNotThrow(() => ItemPedido.validarTresSabores(variantes));
  assert.throws(() => ItemPedido.validarTresSabores([{ ...variantes[0], nome: "BROTO" }, variantes[1], variantes[2]]), (error) => error.code === "PIZZA_FLAVOR_SIZE_MISMATCH");
  assert.throws(() => ItemPedido.validarTresSabores([{ ...variantes[0], produto: { categoria: { nome: "REFRIGERANTES" } } }, variantes[1], variantes[2]]), (error) => error.code === "INVALID_PIZZA_FLAVOR");
});

test("user domain model authenticates without exposing its password hash", async () => {
  const senhaHash = bcrypt.hashSync("senha-forte-123", 4);
  const usuario = Usuario.carregar({ id: 10, nome: "Ana", email: "ana@example.com", senha: senhaHash, perfil: "SUPER_ADMIN", ativo: true });
  assert.equal(await usuario.podeAutenticar("senha-forte-123"), true);
  assert.equal(await usuario.podeAutenticar("senha-incorreta"), false);
  assert.equal(JSON.stringify(usuario).includes(senhaHash), false);
  assert.deepEqual(usuario.dadosParaLogin(), { id: 10, nome: "Ana", email: "ana@example.com", perfil: "SUPER_ADMIN" });
});

test("user domain model prevents an administrator from removing their own access", () => {
  const usuario = Usuario.carregar({ id: 10, nome: "Ana", email: "ana@example.com", senha: "hash", perfil: "SUPER_ADMIN", ativo: true });
  assert.equal(usuario.podePerderAcessoDeAdministrador(10, { ativo: false }), false);
  assert.equal(usuario.podePerderAcessoDeAdministrador(10, { perfil: "GERENTE" }), false);
  assert.equal(usuario.podePerderAcessoDeAdministrador(11, { ativo: false }), true);
});

test("product domain model sorts numeric menu codes before text and null codes", () => {
  const produto = (id, codigo) => Produto.carregar({
    id, codigo, nome: `Produto ${id}`, descricao: null, ingredientes: [], imagem: null,
    disponivel: true, categoriaId: 1, categoria: { id: 1, nome: "Pizzas" }, variantes: [],
    criadoEm: new Date(0), atualizadoEm: new Date(0),
  });
  const produtos = [produto(4, null), produto(3, "Especial"), produto(2, "10"), produto(1, "2")];
  produtos.sort((a, b) => a.compararCodigo(b));
  assert.deepEqual(produtos.map((item) => item.paraResposta().codigo), ["2", "10", "Especial", null]);
});

test("saved address can be used for delivery and is snapshotted into the order", () => {
  const { pedidoSchema } = require("../dist/src/schemas/pedidoSchema.js");
  const pedido = pedidoSchema.parse({
    enderecoId: 22,
    tipoEntrega: "DELIVERY",
    pagamento: "PIX",
    itens: [{ varianteId: 1, quantidade: 1 }],
  });
  assert.equal(pedido.enderecoId, 22);
  assert.equal(pedidoSchema.safeParse({ tipoEntrega: "RETIRADA", pagamento: "PIX", itens: [{ varianteId: 1, quantidade: 1 }], enderecoId: 22 }).success, false);

  const endereco = Endereco.carregar({ id: 22, clienteId: 4, apelido: "Casa", cep: "01001000", logradouro: "Praça da Sé", numero: "123", complemento: null, bairro: "Sé", cidade: "São Paulo", uf: "SP", principal: true, criadoEm: new Date(0), atualizadoEm: new Date(0) });
  assert.deepEqual(endereco.paraSnapshotDePedido(), { enderecoId: 22, cep: "01001000", endereco: "Praça da Sé", numero: "123", complemento: null, bairro: "Sé", cidade: "São Paulo", uf: "SP" });
});

test("address schema normalizes CEP and UF", () => {
  const dados = criarEnderecoSchema.parse({ cep: "01001-000", logradouro: "Praça da Sé", numero: "123", bairro: "Sé", cidade: "São Paulo", uf: "sp" });
  assert.equal(dados.cep, "01001000");
  assert.equal(dados.uf, "SP");
  assert.equal(atualizarEnderecoSchema.safeParse({}).success, false);
});

test("ViaCEP client handles a documented response and a missing CEP using local HTTP simulation", async () => {
  let cepInexistente = false;
  let provedorIndisponivel = false;
  let caminhoRecebido;
  const mockProvider = createServer((req, res) => {
    caminhoRecebido = req.url;
    if (provedorIndisponivel) {
      res.writeHead(503).end();
      return;
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(cepInexistente ? { erro: true } : { cep: "01001-000", logradouro: "Praça da Sé", complemento: "lado ímpar", bairro: "Sé", localidade: "São Paulo", uf: "SP" }));
  });
  await new Promise((resolve) => mockProvider.listen(0, "127.0.0.1", resolve));
  const service = new ViaCepService(`http://127.0.0.1:${mockProvider.address().port}/ws`);
  try {
    const dados = await service.consultar("01001000");
    assert.equal(caminhoRecebido, "/ws/01001000/json/");
    assert.deepEqual(dados, { cep: "01001-000", logradouro: "Praça da Sé", complemento: "lado ímpar", bairro: "Sé", cidade: "São Paulo", uf: "SP" });
    cepInexistente = true;
    await assert.rejects(service.consultar("99999999"), (error) => error.statusCode === 404 && error.code === "CEP_NOT_FOUND");
    provedorIndisponivel = true;
    await assert.rejects(service.consultar("01001000"), (error) => error.statusCode === 502 && error.code === "CEP_PROVIDER_UNAVAILABLE");
  } finally {
    await new Promise((resolve, reject) => mockProvider.close((error) => error ? reject(error) : resolve()));
  }
});
