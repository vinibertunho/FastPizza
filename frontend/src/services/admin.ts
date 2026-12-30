import { request } from "./api";
import type { User } from "../types";

const ADMIN_TOKEN_KEY = "fastpizza-admin-token";
const ADMIN_USER_KEY = "fastpizza-admin-user";
const ADMIN_PROFILES = ["SUPER_ADMIN", "GERENTE", "ATENDENTE"];

export type AdminSession = { token: string; usuario: User };
export type AdminDashboard = {
  produtosDisponiveis: number;
  pedidosEmAberto: number;
  usuariosAtivos: number;
  vendasConcluidas: { quantidade: number; totalCentavos: number };
  vendasHoje: { quantidade: number; totalCentavos: number };
  vendasMes: { quantidade: number; totalCentavos: number };
};

export function readAdminSession(): AdminSession | null {
  try {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    const usuario = JSON.parse(localStorage.getItem(ADMIN_USER_KEY) || "null") as User | null;
    if (!token || !usuario || !ADMIN_PROFILES.includes(usuario.perfil)) return null;
    return { token, usuario };
  } catch {
    return null;
  }
}

export async function loginAdmin(email: string, senha: string): Promise<AdminSession> {
  const session = await request<AdminSession>("/usuarios/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  }, null);

  if (!ADMIN_PROFILES.includes(session.usuario.perfil)) {
    throw new Error("Esta área é exclusiva para administradores e gerentes.");
  }

  localStorage.setItem(ADMIN_TOKEN_KEY, session.token);
  localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(session.usuario));
  return session;
}

export function adminRequest<T>(path: string, token: string, options: RequestInit = {}): Promise<T> {
  // Os componentes podem manter um token antigo em memória; prefira o último renovado no storage.
  return request<T>(path, options, localStorage.getItem(ADMIN_TOKEN_KEY) || token);
}

export function logoutAdmin() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_USER_KEY);
}
