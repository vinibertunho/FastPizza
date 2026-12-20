// Número público provisório para o teste autorizado pelo desenvolvedor.
export const testSupportNumber = "5519993220231";

export const supportTopics = [
  { id: "pedido", label: "Ajuda com meu pedido", message: "Olá! Preciso de ajuda com meu pedido na Fast Pizza." },
  { id: "cardapio", label: "Dúvida sobre o cardápio", message: "Olá! Tenho uma dúvida sobre o cardápio da Fast Pizza." },
  { id: "pagamento", label: "Dúvida sobre pagamento", message: "Olá! Tenho uma dúvida sobre o pagamento na Fast Pizza." },
  { id: "outro", label: "Outra dúvida", message: "Olá! Preciso de ajuda com a Fast Pizza." },
] as const;

export function supportLinks(number: string) {
  if (!/^55[1-9][0-9][0-9]{8,9}$/.test(number)) return null;
  return supportTopics.map(({ id, label, message }) => ({
    id, label, url: `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
  }));
}
