const API_URL = (process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production" ? "/api" : "http://localhost:3001/api")).replace(/\/$/, "");

export async function request<T>(path: string, options: RequestInit = {}, authToken?: string | null): Promise<T> {
  const token = authToken === undefined ? localStorage.getItem("fastpizza-token") : authToken;
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      `Não foi possível conectar à API (${API_URL}). Confira se o backend está rodando e se CORS_ORIGIN inclui o endereço do site.`,
    );
  }
  const body = await response.json().catch(() => null) as { data?: T; message?: string } | null;
  if (!response.ok) throw new Error(body?.message || "Não foi possível concluir a solicitação.");
  return body?.data as T;
}
