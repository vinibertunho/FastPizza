"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/src/context/StoreContext";
import CheckoutPage from "@/src/screens/CheckoutPage";

export default function CheckoutRoute() {
  const { user } = useStore();
  const router = useRouter();
  useEffect(() => {
    if (!user) router.replace("/conta?from=%2Ffinalizar");
  }, [router, user]);
  return user ? <CheckoutPage /> : null;
}
