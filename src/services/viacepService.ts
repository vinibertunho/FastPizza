import AppError from "../errors/AppError";

type ViaCepResposta = {
  cep?: string;
  logradouro?: string;
  complemento?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean | string;
};

export class ViaCepService {
  constructor(private readonly baseUrl = "https://viacep.com.br/ws") {}

  async consultar(cep: string) {
    try {
      const resposta = await fetch(`${this.baseUrl.replace(/\/$/, "")}/${cep}/json/`, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(5000),
      });
      if (!resposta.ok) throw new Error(`ViaCEP respondeu HTTP ${resposta.status}`);
      const dados = await resposta.json() as ViaCepResposta;
      if (dados.erro === true || dados.erro === "true") {
        throw new AppError(404, "CEP_NOT_FOUND", "O CEP não foi encontrado.");
      }
      if (!dados.cep || !dados.uf) throw new Error("ViaCEP retornou dados incompletos");
      return {
        cep: dados.cep,
        logradouro: dados.logradouro ?? "",
        complemento: dados.complemento ?? "",
        bairro: dados.bairro ?? "",
        cidade: dados.localidade ?? "",
        uf: dados.uf,
      };
    } catch (erro) {
      if (erro instanceof AppError) throw erro;
      throw new AppError(502, "CEP_PROVIDER_UNAVAILABLE", "Não foi possível consultar o CEP agora. Tente novamente ou preencha o endereço manualmente.");
    }
  }
}

export default new ViaCepService();
