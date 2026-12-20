import type { Product } from "../types";

const api = (process.env.FASTPIZZA_API_URL || (process.env.NODE_ENV === "production"
  ? "https://expert-steelblue-badger-91.hostingersite.com/api"
  : "http://localhost:3001/api")).replace(/\/$/, "");

async function readPublic<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${api}${path}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const body = await response.json() as { data?: T };
    return body.data ?? null;
  } catch {
    return null;
  }
}

export async function publicProducts(): Promise<Product[]> {
  const products = await readPublic<Product[]>("/produtos");
  return Array.isArray(products) ? products : [];
}

export function publicProduct(id: string): Promise<Product | null> {
  return /^\d+$/.test(id) ? readPublic<Product>(`/produtos/${id}`) : Promise.resolve(null);
}
