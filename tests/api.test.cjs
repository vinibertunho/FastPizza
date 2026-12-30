const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const app = require("../dist/src/app.js").default;
const { pedidoSchema } = require("../dist/src/schemas/pedidoSchema.js");
const { cadastroSchema } = require("../dist/src/schemas/usuarioSchema.js");
const Usuario = require("../dist/src/models/Usuario.js").default;
const Produto = require("../dist/src/models/Produto.js").default;
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { createServer } = require("node:http");
const Endereco = require("../dist/src/models/Endereco.js").default;
const ItemPedido = require("../dist/src/models/ItemPedido.js").default;
const { ViaCepService } = require("../dist/src/services/viacepService.js");
const prisma = require("../dist/src/database/prisma.js").default;
const { atualizarEnderecoSchema, criarEnderecoSchema } = require("../dist/src/schemas/enderecoSchema.js");
const { gerarToken } = require("../dist/src/utils/jwt.js");
const { dataHojeEmSaoPaulo, dataIsoValida, intervaloDoDiaEmSaoPaulo, intervaloDoMesEmSaoPaulo } = require("../dist/src/utils/dataLocal.js");
const { Prisma } = require("@prisma/client");

let server;
let baseUrl;

test("cardápio online aceita bebidas de delivery sem limitar o tamanho e oculta sucos e bebidas do salão", () => {
  const { permitidoNoCardapioOnline } = require("../dist/src/utils/cardapioOnline.js");
  const aceita = (categoria, nome) => permitidoNoCardapioOnline({ categoria: { nome: categoria }, nome });
  for (const nome of ["Refrigerante Lata", "Citrus/Água Tônica Lata", "Água com/sem gás",
    "H2OH/Limoneto/Chá", "Energético", "Coca-Cola 2 L", "Guaraná 2 L"])
    assert.equal(aceita("REFRIGERANTES", nome), true);
  for (const [categoria, nome] of [["DRINKS", "Mojito"], ["SUCOS", "Suco Infantil"],
    ["SUCOS", "Suco Natural"], ["SUCOS", "Suco de frutas congeladas"], ["SUCOS", "Suco Jarra"],
    ["CHOPP", "Chopp Torre 2,5 l"], ["APERITIVOS", "Gin"], ["CERVEJAS", "Original Lata"]])
    assert.equal(aceita(categoria, nome), false);
  assert.equal(aceita("PIZZAS_SALGADAS", "Escarola"), true);
});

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
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "DENY");
  assert.match(response.headers.get("content-security-policy"), /frame-ancestors 'none'/);
});

test("daily order history uses the Valinhos business-day boundary", () => {
  assert.equal(dataIsoValida("2026-12-29"), true);
  assert.equal(dataIsoValida("2026-02-30"), false);
  assert.equal(dataIsoValida("29-12-2026"), false);
  const range = intervaloDoDiaEmSaoPaulo("2026-12-29");
  assert.equal(range.inicio.toISOString(), "2026-12-29T03:00:00.000Z");
  assert.equal(range.fim.toISOString(), "2026-12-30T03:00:00.000Z");
  assert.match(dataHojeEmSaoPaulo(new Date("2026-12-30T02:00:00.000Z")), /^2026-12-29$/);
});

test("monthly sales use the Valinhos month boundary, including December rollover", () => {
  const december = intervaloDoMesEmSaoPaulo(new Date("2026-12-15T15:00:00.000Z"));
  assert.equal(december.inicio.toISOString(), "2026-12-01T03:00:00.000Z");
  assert.equal(december.fim.toISOString(), "2027-01-01T03:00:00.000Z");
  const january = intervaloDoMesEmSaoPaulo(new Date("2027-01-15T15:00:00.000Z"));
  assert.equal(january.inicio.toISOString(), "2027-01-01T03:00:00.000Z");
  assert.equal(january.fim.toISOString(), "2027-02-01T03:00:00.000Z");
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
  assert.ok(spec.paths["/api/produtos/gerenciamento"]);
  assert.ok(spec.paths["/api/produtos/{id}/disponibilidade"]);
});

test("store status is public and reports whether online orders are enabled", async () => {
  const originalFindUnique = prisma.configuracaoPedidos.findUnique;
  prisma.configuracaoPedidos.findUnique = async () => ({ lojaAberta: false });
  try {
    const response = await fetch(`${baseUrl}/api/pedidos/status-loja`);
    const body = await response.json();
    assert.equal(response.status, 200);
    assert.equal(body.data.lojaAberta, false);
  } finally {
    prisma.configuracaoPedidos.findUnique = originalFindUnique;
  }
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

test("duplicate registration identifies whether the email or phone is already used", async () => {
  const originalCreate = prisma.usuario.create;
  prisma.usuario.create = async ({ data }) => {
    const target = data.email === "email-ja-usado@example.com" ? ["email"] : ["telefone"];
    throw new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
      code: "P2002",
      clientVersion: "6.19.3",
      meta: { target },
    });
  };

  try {
    const requestRegistration = (email) => fetch(`${baseUrl}/api/usuarios/cadastro`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nome: "Cliente Novo", email, senha: "senha-teste-123", telefone: "19999990000" }),
    });
    const duplicateEmail = await requestRegistration("email-ja-usado@example.com");
    const duplicateEmailBody = await duplicateEmail.json();
    assert.equal(duplicateEmail.status, 409);
    assert.equal(duplicateEmailBody.code, "EMAIL_ALREADY_REGISTERED");

    const duplicatePhone = await requestRegistration("email-novo@example.com");
    const duplicatePhoneBody = await duplicatePhone.json();
    assert.equal(duplicatePhone.status, 409);
    assert.equal(duplicatePhoneBody.code, "PHONE_ALREADY_REGISTERED");
  } finally {
    prisma.usuario.create = originalCreate;
  }
});

test("profile endpoint requires authentication", async () => {
  const response = await fetch(`${baseUrl}/api/usuarios/me`);
  const body = await response.json();
  assert.equal(response.status, 401);
  assert.equal(body.code, "AUTHENTICATION_REQUIRED");
});

test("customer registration, login, profile and admin-route protection work end to end", async () => {
  const originalCreate = prisma.usuario.create;
  const originalFindUnique = prisma.usuario.findUnique;
  const senhaHash = await bcrypt.hash("senha-teste-123", 4);
  const publicUser = {
    id: 987654,
    nome: "Cliente de Teste",
    email: "cliente-teste@example.com",
    perfil: "CLIENTE",
    ativo: true,
    criadoEm: new Date("2026-01-01T00:00:00.000Z"),
    cliente: { id: 987654, nome: "Cliente de Teste", telefone: "19999990000" },
  };
  let storedUser;
  prisma.usuario.create = async ({ data }) => {
    assert.equal(data.perfil, "CLIENTE");
    assert.equal(data.cliente.create.telefone, "19999990000");
    storedUser = { ...publicUser, senha: senhaHash };
    return publicUser;
  };
  prisma.usuario.findUnique = async (args) => {
    if (args.where.email) return storedUser ?? null;
    if (args.where.id) {
      if (args.select?.cliente) return storedUser ? publicUser : null;
      if (args.select?.ativo && args.select?.perfil) return storedUser ? { ativo: true, perfil: "CLIENTE", senha: storedUser.senha } : null;
      return storedUser ? publicUser : null;
    }
    return null;
  };

  try {
    const registration = await fetch(`${baseUrl}/api/usuarios/cadastro`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ nome: publicUser.nome, email: publicUser.email, senha: "senha-teste-123", telefone: "19999990000" }),
    });
    const registrationBody = await registration.json();
    assert.equal(registration.status, 201);
    assert.equal(registrationBody.data.perfil, "CLIENTE");
    assert.equal("senha" in registrationBody.data, false);

    const login = await fetch(`${baseUrl}/api/usuarios/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: publicUser.email.toUpperCase(), senha: "senha-teste-123" }),
    });
    const loginBody = await login.json();
    assert.equal(login.status, 200);
    assert.ok(loginBody.data.token);
    assert.equal(login.headers.get("cache-control"), "no-store");
    const tokenClaims = jwt.decode(loginBody.data.token);
    assert.equal(tokenClaims.exp - tokenClaims.iat, 30 * 24 * 60 * 60);
    assert.deepEqual(loginBody.data.usuario, { id: publicUser.id, nome: publicUser.nome, email: publicUser.email, perfil: "CLIENTE" });

    const profile = await fetch(`${baseUrl}/api/usuarios/me`, { headers: { authorization: `Bearer ${loginBody.data.token}` } });
    const profileBody = await profile.json();
    assert.equal(profile.status, 200);
    assert.equal(profileBody.data.id, publicUser.id);
    assert.equal(profile.headers.get("cache-control"), "no-store");
    assert.equal("senha" in profileBody.data, false);
    const renewedToken = profile.headers.get("x-fastpizza-session");
    assert.ok(renewedToken, "requisição autenticada deve renovar a sessão");
    const renewedClaims = jwt.decode(renewedToken);
    assert.equal(renewedClaims.exp - renewedClaims.iat, 30 * 24 * 60 * 60);

    const adminList = await fetch(`${baseUrl}/api/usuarios`, { headers: { authorization: `Bearer ${loginBody.data.token}` } });
    assert.equal(adminList.status, 403);

    const badLogin = await fetch(`${baseUrl}/api/usuarios/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: publicUser.email, senha: "senha-incorreta" }),
    });
    assert.equal(badLogin.status, 401);
    assert.equal((await badLogin.json()).code, "INVALID_CREDENTIALS");

    storedUser.senha = await bcrypt.hash("nova-senha-teste", 4);
    const oldSession = await fetch(`${baseUrl}/api/usuarios/me`, {
      headers: { authorization: `Bearer ${loginBody.data.token}` },
    });
    assert.equal(oldSession.status, 401);
  } finally {
    prisma.usuario.create = originalCreate;
    prisma.usuario.findUnique = originalFindUnique;
  }
});

test("only administrators can pause a pizza flavor, and paused flavors are rejected in new orders", async () => {
  const responseWithoutToken = await fetch(`${baseUrl}/api/produtos/gerenciamento`);
  assert.equal(responseWithoutToken.status, 401);

  const originalUserFindUnique = prisma.usuario.findUnique;
  const originalProductFindMany = prisma.produto.findMany;
  const originalProductFindUnique = prisma.produto.findUnique;
  const originalProductUpdate = prisma.produto.update;
  const originalCustomerFindUnique = prisma.cliente.findUnique;
  const originalTransaction = prisma.$transaction;
  const adminId = 987650;
  const customerId = 987651;
  const senhaHash = "hash-sintetico-para-teste";
  const adminToken = gerarToken({ id: adminId, perfil: "SUPER_ADMIN", senhaHash });
  const customerToken = gerarToken({ id: customerId, perfil: "CLIENTE", senhaHash });
  const pizza = {
    id: 987652, codigo: "TEST", nome: "Pizza Teste", descricao: null, ingredientes: [], imagem: null,
    disponivel: true, categoriaId: 1, categoria: { id: 1, nome: "PIZZAS_SALGADAS" },
    variantes: [{ id: 987653, nome: "GRANDE", preco: 5000, produtoId: 987652 }],
    criadoEm: new Date("2026-01-01T00:00:00.000Z"), atualizadoEm: new Date("2026-01-01T00:00:00.000Z"),
  };
  prisma.usuario.findUnique = async ({ where }) => where.id === adminId
    ? { perfil: "SUPER_ADMIN", ativo: true, senha: senhaHash }
    : where.id === customerId ? { perfil: "CLIENTE", ativo: true, senha: senhaHash } : null;
  prisma.produto.findMany = async ({ where }) => where?.disponivel === true
    ? (pizza.disponivel ? [{ ...pizza }] : [])
    : [{ ...pizza }];
  prisma.produto.findUnique = async () => ({ ...pizza });
  prisma.produto.update = async ({ data }) => {
    pizza.disponivel = data.disponivel;
    return { ...pizza };
  };

  try {
    const headers = { authorization: `Bearer ${adminToken}`, "content-type": "application/json" };
    const listing = await fetch(`${baseUrl}/api/produtos/gerenciamento`, { headers });
    const listingBody = await listing.json();
    assert.equal(listing.status, 200);
    assert.equal(listingBody.data[0].disponivel, true);
    assert.ok(listing.headers.get("x-fastpizza-session"), "sessão administrativa também deve ser renovada");

    const paused = await fetch(`${baseUrl}/api/produtos/${pizza.id}/disponibilidade`, {
      method: "PATCH", headers, body: JSON.stringify({ disponivel: false }),
    });
    const pausedBody = await paused.json();
    assert.equal(paused.status, 200);
    assert.equal(pausedBody.data.disponivel, false);

    const publicCatalog = await fetch(`${baseUrl}/api/produtos`);
    assert.equal(publicCatalog.status, 200);
    assert.equal((await publicCatalog.json()).data.length, 0);

    prisma.cliente.findUnique = async () => ({ id: 987654 });
    prisma.$transaction = async (callback) => callback({
      configuracaoPedidos: { findUnique: async () => ({ lojaAberta: true, aceitarAutomatico: false }) },
      endereco: { findFirst: async () => null },
      variante: { findMany: async ({ where }) => {
        assert.equal(where.produto.disponivel, true);
        return [];
      } },
      borda: { findMany: async () => [] },
      pedido: { create: async () => { throw new Error("Um sabor pausado não pode gerar pedido."); } },
    });
    const orderAttempt = await fetch(`${baseUrl}/api/pedidos`, {
      method: "POST",
      headers: { authorization: `Bearer ${customerToken}`, "content-type": "application/json" },
      body: JSON.stringify({ tipoEntrega: "RETIRADA", pagamento: "PIX", itens: [{ varianteId: pizza.variantes[0].id, quantidade: 1 }] }),
    });
    assert.equal(orderAttempt.status, 400);
    assert.equal((await orderAttempt.json()).code, "INVALID_VARIANT");

    const customerAttempt = await fetch(`${baseUrl}/api/produtos/${pizza.id}/disponibilidade`, {
      method: "PATCH",
      headers: { authorization: `Bearer ${customerToken}`, "content-type": "application/json" },
      body: JSON.stringify({ disponivel: true }),
    });
    assert.equal(customerAttempt.status, 403);

    pizza.categoria = { id: 2, nome: "REFRIGERANTES" };
    const nonPizzaAttempt = await fetch(`${baseUrl}/api/produtos/${pizza.id}/disponibilidade`, {
      method: "PATCH", headers, body: JSON.stringify({ disponivel: false }),
    });
    assert.equal(nonPizzaAttempt.status, 400);
    assert.equal((await nonPizzaAttempt.json()).code, "NOT_A_PIZZA_FLAVOR");
  } finally {
    prisma.usuario.findUnique = originalUserFindUnique;
    prisma.produto.findMany = originalProductFindMany;
    prisma.produto.findUnique = originalProductFindUnique;
    prisma.produto.update = originalProductUpdate;
    prisma.cliente.findUnique = originalCustomerFindUnique;
    prisma.$transaction = originalTransaction;
  }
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

test("order accepts two or three distinct pizza flavors and rejects invalid counts or mixed formats", () => {
  const { pedidoSchema } = require("../dist/src/schemas/pedidoSchema.js");
  const pedido = (item) => ({ tipoEntrega: "RETIRADA", pagamento: "PIX", itens: [item] });
  assert.equal(pedidoSchema.safeParse(pedido({ saboresVarianteIds: [10, 20, 30], quantidade: 1 })).success, true);
  assert.equal(pedidoSchema.safeParse(pedido({ saboresVarianteIds: [10, 20], quantidade: 1 })).success, true);
  assert.equal(pedidoSchema.safeParse(pedido({ saboresVarianteIds: [10], quantidade: 1 })).success, false);
  assert.equal(pedidoSchema.safeParse(pedido({ saboresVarianteIds: [10, 20, 30, 40], quantidade: 1 })).success, false);
  assert.equal(pedidoSchema.safeParse(pedido({ saboresVarianteIds: [10, 10, 30], quantidade: 1 })).success, false);
  assert.equal(pedidoSchema.safeParse(pedido({ varianteId: 10, saboresVarianteIds: [10, 20, 30], quantidade: 1 })).success, false);
});

test("three-flavor pizza charges the rounded mean and adds the border once", () => {
  const precoUnitario = ItemPedido.calcularPrecoTresSabores([4300, 5500, 6200]);
  const linha = new ItemPedido(2, precoUnitario, 800);
  assert.equal(precoUnitario, 5333);
  assert.equal(linha.subtotal, 12266);
  assert.equal(ItemPedido.calcularPrecoTresSabores([1, 1, 3]), 2);
  assert.equal(ItemPedido.calcularPrecoMedioSabores([4300, 5500]), 4900);
  assert.equal(ItemPedido.calcularPrecoMedioSabores([1, 2]), 2);
});

test("three-flavor pizza requires three pizza variants of the same size", () => {
  const variantes = [10, 20, 30].map((id) => ({ id, nome: "GRANDE", produto: { categoria: { nome: "PIZZAS_SALGADAS" } } }));
  assert.doesNotThrow(() => ItemPedido.validarTresSabores(variantes));
  assert.doesNotThrow(() => ItemPedido.validarSabores(variantes.slice(0, 2)));
  const brotos = variantes.map((variant) => ({ ...variant, nome: "BROTO" }));
  assert.doesNotThrow(() => ItemPedido.validarSabores(brotos.slice(0, 2)));
  assert.throws(() => ItemPedido.validarSabores(brotos), (error) => error.code === "BROTO_THREE_FLAVORS_NOT_ALLOWED");
  assert.throws(() => ItemPedido.validarTresSabores([{ ...variantes[0], nome: "MEDIA" }, variantes[1], variantes[2]]), (error) => error.code === "PIZZA_FLAVOR_SIZE_MISMATCH");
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
  const semCep = { logradouro: "Rua das Flores", numero: "12", bairro: "Centro", cidade: "Campinas", uf: "sp" };
  assert.equal(criarEnderecoSchema.parse(semCep).cep, undefined);
  assert.equal(criarEnderecoSchema.parse({ ...semCep, cep: null }).cep, null);
  assert.equal(atualizarEnderecoSchema.parse({ cep: "" }).cep, null);
  assert.equal(criarEnderecoSchema.safeParse({ ...semCep, cep: "123" }).success, false);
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

test("borda mista exige duas bordas distintas e calcula a média no servidor", async () => {
  const pedido = (item) => ({ tipoEntrega: "RETIRADA", pagamento: "PIX", itens: [item] });
  assert.equal(pedidoSchema.safeParse(pedido({ varianteId: 1, bordaId: 2, bordaSecundariaId: 3, quantidade: 2 })).success, true);
  assert.equal(pedidoSchema.safeParse(pedido({ varianteId: 1, bordaSecundariaId: 3, quantidade: 2 })).success, false);
  assert.equal(pedidoSchema.safeParse(pedido({ varianteId: 1, bordaId: 2, bordaSecundariaId: 2, quantidade: 2 })).success, false);
  const service = require("../dist/src/services/pedidoService.js").default;
  const originalCustomer = prisma.cliente.findUnique;
  const originalTransaction = prisma.$transaction;
  let saved;
  const borders = [{ id: 2, preco: 701 }, { id: 3, preco: 1000 }];
  let automatico = false;
  prisma.cliente.findUnique = async () => ({ id: 1 });
  prisma.$transaction = async (callback) => callback({
    configuracaoPedidos: { findUnique: async () => ({ aceitarAutomatico: automatico }) },
    variante: { findMany: async () => [{ id: 1, preco: 5000, produto: { nome: "Pizza", categoria: { nome: "PIZZAS_SALGADAS" } } }] },
    borda: { findMany: async () => borders },
    pedido: { create: async ({ data }) => { saved = data; return data; } },
  });
  try {
    const data = pedidoSchema.parse(pedido({ varianteId: 1, bordaId: 2, bordaSecundariaId: 3, quantidade: 2 }));
    await service.criar(1, data);
    assert.equal(saved.itens.create[0].precoBorda, 851);
    assert.equal(saved.itens.create[0].bordaSecundariaId, 3);
    assert.equal(saved.total, 11702);
    assert.equal(saved.status, undefined);
    automatico = true;
    await service.criar(1, data);
    assert.equal(saved.status, "CONFIRMADO");
    assert.deepEqual(saved.impressaoAutomatica, { create: {} });
    borders.pop();
    await assert.rejects(() => service.criar(1, data), (error) => error.code === "INVALID_BORDER");
  } finally {
    prisma.cliente.findUnique = originalCustomer;
    prisma.$transaction = originalTransaction;
  }
});

test("closed store rejects new customer orders before saving", async () => {
  const service = require("../dist/src/services/pedidoService.js").default;
  const originalCustomer = prisma.cliente.findUnique;
  const originalTransaction = prisma.$transaction;
  prisma.cliente.findUnique = async () => ({ id: 1 });
  prisma.$transaction = async callback => callback({
    configuracaoPedidos: { findUnique: async () => ({ lojaAberta: false }) },
  });
  try {
    const data = pedidoSchema.parse({ tipoEntrega: "RETIRADA", pagamento: "PIX", itens: [{ varianteId: 1, quantidade: 1 }] });
    await assert.rejects(() => service.criar(1, data), error => error.statusCode === 409 && error.code === "STORE_CLOSED");
  } finally {
    prisma.cliente.findUnique = originalCustomer;
    prisma.$transaction = originalTransaction;
  }
});

test("adicionais usam preços do banco por cobertura e quantidade", async () => {
  const pedido = (adicionais) => ({
    tipoEntrega: "RETIRADA", pagamento: "PIX",
    itens: [{ varianteId: 1, quantidade: 2, adicionais }],
  });
  assert.equal(pedidoSchema.safeParse(pedido([{ adicionalId: 2, cobertura: "MEIA", preco: 1 }])).success, false);
  assert.equal(pedidoSchema.safeParse(pedido([{ adicionalId: 2, cobertura: "MEIA" }, { adicionalId: 2, cobertura: "INTEIRA" }])).success, false);
  const service = require("../dist/src/services/pedidoService.js").default;
  const originalCustomer = prisma.cliente.findUnique;
  const originalTransaction = prisma.$transaction;
  let saved;
  let categoria = "PIZZAS_SALGADAS";
  prisma.cliente.findUnique = async () => ({ id: 1 });
  prisma.$transaction = async callback => callback({
    configuracaoPedidos: { findUnique: async () => null },
    variante: { findMany: async () => [{ id: 1, preco: 5000, produto: { nome: "Pizza", categoria: { nome: categoria } } }] },
    borda: { findMany: async () => [] },
    adicional: { findMany: async () => [{ id: 2, nome: "Catupiry", precoMeia: 1000, precoInteira: 2000 }] },
    pedido: { create: async ({ data }) => { saved = data; return data; } },
  });
  try {
    const data = pedidoSchema.parse(pedido([{ adicionalId: 2, cobertura: "MEIA" }]));
    await service.criar(1, data);
    assert.equal(saved.total, 12000);
    assert.equal(saved.itens.create[0].adicionais.create[0].preco, 1000);
    categoria = "REFRIGERANTES";
    await assert.rejects(() => service.criar(1, data), error => error.code === "INVALID_ADDITION");
  } finally {
    prisma.cliente.findUnique = originalCustomer;
    prisma.$transaction = originalTransaction;
  }
});

test("vale-refeição é aceito sem troco e rejeita valor de troco", () => {
  const pedido = { tipoEntrega: "RETIRADA", pagamento: "VALE_REFEICAO", itens: [{ varianteId: 1, quantidade: 1 }] };
  assert.equal(pedidoSchema.parse(pedido).pagamento, "VALE_REFEICAO");
  assert.equal(pedidoSchema.safeParse({ ...pedido, trocoPara: 10000 }).success, false);
});

test("fila de impressão reserva um pedido e exige o token para concluir", async () => {
  const atendimento = require("../dist/src/services/atendimentoPedidosService.js").default;
  const fila = prisma.impressaoPedido;
  const originalFind = fila.findFirst;
  const originalUpdate = fila.updateMany;
  const originalOrder = prisma.pedido.findUniqueOrThrow;
  const originalQuery = prisma.$queryRaw;
  const updates = [];
  fila.findFirst = async () => ({ pedidoId: 42 });
  fila.updateMany = async args => { updates.push(args); return { count: 1 }; };
  prisma.pedido.findUniqueOrThrow = async () => ({ id: 42 });
  prisma.$queryRaw = async () => [{ pronto: true }];
  try {
    const job = await atendimento.reservarImpressao();
    assert.equal(job.pedido.id, 42);
    assert.match(job.reservaToken, /^[0-9a-f-]{36}$/);
    assert.equal(updates[0].where.concluidaEm, null);
    await atendimento.concluirImpressao(42, job.reservaToken);
    assert.equal(updates[1].where.reservaToken, job.reservaToken);
    fila.updateMany = async () => ({ count: 0 });
    await assert.rejects(() => atendimento.concluirImpressao(42, job.reservaToken), error => error.code === "PRINT_RESERVATION_INVALID");
  } finally {
    fila.findFirst = originalFind;
    fila.updateMany = originalUpdate;
    prisma.pedido.findUniqueOrThrow = originalOrder;
    prisma.$queryRaw = originalQuery;
  }
});

test("CEP aceita hífen, espaços e formatação de celular com oito dígitos", () => {
  const { consultarCepSchema } = require("../dist/src/schemas/enderecoSchema.js");
  for (const cep of ["01310930", "01310-930", "01310‑930", " 01310 – 930 ", "0131-0930"]) {
    assert.equal(consultarCepSchema.parse({ cep }).cep, "01310930");
    const pedido = pedidoSchema.parse({ tipoEntrega: "RETIRADA", pagamento: "PIX", cep, itens: [{ varianteId: 1, quantidade: 1 }] });
    assert.equal(pedido.cep, "01310930");
  }
  for (const cep of ["3273-649", "01310-93", "01310abc930"]) {
    assert.equal(consultarCepSchema.safeParse({ cep }).success, false);
  }
});

test("ingredientes especiais aceitam até dois sabores, enquanto figo aceita três", () => {
  const variant = (nome, ingredientes = []) => ({ nome: "GRANDE", produto: { nome, ingredientes, categoria: { nome: "PIZZAS_SALGADAS" } } });
  const normal = [variant("Muçarela"), variant("Calabresa"), variant("Figo")];
  assert.doesNotThrow(() => ItemPedido.validarSabores(normal));
  for (const product of [variant("Filé Mignon"), variant("Filé Mignon ao Creme"), variant("Camarão"), variant("Bacalhau"), variant("Alho Poró"), variant("Berinjela"), variant("Especial", ["filé mignon"])]) {
    assert.doesNotThrow(() => ItemPedido.validarSabores([normal[0], product]));
    assert.throws(() => ItemPedido.validarSabores([normal[0], product, normal[2]]), (error) => error.code === "PIZZA_THREE_FLAVORS_NOT_ALLOWED");
  }
});
test("previsão demonstrativa considera fila e retorno dos entregadores", () => {
  const { calcularPrevisao } = require("../dist/src/services/previsaoEntregaService");
  assert.equal(calcularPrevisao(25, 15, 0, 0, 5, 1), 40);
  assert.equal(calcularPrevisao(25, 15, 2, 2, 5, 2), 80);
});

test("cancelamento exige motivo válido", () => {
  const { cancelarPedidoSchema } = require("../dist/src/schemas/pedidoSchema");
  assert.equal(cancelarPedidoSchema.safeParse({ motivo: "  " }).success, false);
  assert.equal(cancelarPedidoSchema.parse({ motivo: " Mudei de ideia " }).motivo, "Mudei de ideia");
});
