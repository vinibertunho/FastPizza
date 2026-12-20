"use client";

import type { ReactNode } from "react";
import { useStore } from "../context/StoreContext";
import BottomNavigation from "./BottomNavigation";
import FeedbackMessage from "./FeedbackMessage";
import Footer from "./Footer";
import Header from "./Header";
import WhatsAppSupport from "./WhatsAppSupport";

export default function PublicStoreShell({ children }: { children: ReactNode }) {
  const { error, notice, setError, setNotice } = useStore();
  return <div className="app-shell min-h-screen w-full">
    <Header />
    <main className="main-content w-full" data-gsap="page">
      <FeedbackMessage error={error} notice={notice} clearError={() => setError("")} clearNotice={() => setNotice("")} />
      {children}
    </main>
    <Footer />
    <BottomNavigation />
    <WhatsAppSupport />
  </div>;
}
