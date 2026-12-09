import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import BottomNavigation from "./components/BottomNavigation";
import FeedbackMessage from "./components/FeedbackMessage";
import Footer from "./components/Footer";
import Header from "./components/Header";
import { useStore } from "./context/StoreContext";
import AccountPage from "./pages/AccountPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import HomePage from "./pages/HomePage";
import MenuPage from "./pages/MenuPage";
import OrdersPage from "./pages/OrdersPage";
import ProductPage from "./pages/ProductPage";
import RodizioPage from "./pages/RodizioPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminFlavorsPage from "./pages/AdminFlavorsPage";

function NotFoundPage() {
  return <section className="empty-state"><h1>Página não encontrada</h1><Link className="primary-button" to="/">Voltar ao início</Link></section>;
}

function CheckoutRoute() {
  const { user } = useStore();
  const location = useLocation();
  return user
    ? <CheckoutPage />
    : <Navigate to="/conta" replace state={{ from: `${location.pathname}${location.search}` }} />;
}

export default function App() {
  const { error, notice, setError, setNotice } = useStore();
  const location = useLocation();
  if (location.pathname.startsWith("/admin")) return <Routes><Route path="/admin" element={<AdminLoginPage />} /><Route path="/admin/painel" element={<AdminDashboardPage />} /><Route path="/admin/sabores" element={<AdminFlavorsPage />} /><Route path="*" element={<NotFoundPage />} /></Routes>;
  return <div className="app-shell"><Header /><main className="main-content"><FeedbackMessage error={error} notice={notice} clearError={() => setError("")} clearNotice={() => setNotice("")} /><Routes location={location}><Route path="/" element={<HomePage />} /><Route path="/cardapio" element={<MenuPage />} /><Route path="/produto/:id" element={<ProductPage />} /><Route path="/rodizio" element={<RodizioPage />} /><Route path="/carrinho" element={<CartPage />} /><Route path="/finalizar" element={<CheckoutRoute />} /><Route path="/pedidos" element={<OrdersPage />} /><Route path="/conta" element={<AccountPage />} /><Route path="*" element={<NotFoundPage />} /></Routes></main><Footer /><BottomNavigation /></div>;
}
