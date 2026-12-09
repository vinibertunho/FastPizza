import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import Icon from "../components/Icon";

export default function CheckoutPage() {
  const { user } = useStore();
  return <section className="content-section checkout-page"><p className="eyebrow red">FINALIZAÇÃO</p><h1>Detalhes da entrega e pagamento</h1><div className="checkout-account"><span><Icon name="user" /></span><div><small>Pedido associado à sua conta</small><strong>{user?.nome}</strong><p>{user?.email}</p></div></div><div className="pending-card"><span>⏳</span><h2>Esta etapa está em definição</h2><p>A pizzaria ainda vai confirmar as formas de pagamento e as regras da entrega. Assim que essas informações forem definidas, esta tela poderá concluir o pedido com segurança.</p><Link className="primary-button back-to-cart" to="/carrinho">Voltar ao carrinho</Link></div></section>;
}
