"use client";

import type { ReactNode } from "react";
import { StoreProvider } from "../context/StoreContext";
import ScrollMotion from "./ScrollMotion";
import SmoothScroll from "./SmoothScroll";

export default function ClientProviders({ children }: { children: ReactNode }) {
  return <StoreProvider><SmoothScroll>{children}<ScrollMotion /></SmoothScroll></StoreProvider>;
}
