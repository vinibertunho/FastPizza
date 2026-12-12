import { Link } from "../lib/navigation";

const developer = {
  name: "Vinícius Bertunho",
  whatsapp: "5519993220231",
  label: "(19) 99322-0231",
};

export default function Footer() {
  return <footer className="site-footer"><strong>Fast Pizza</strong><p>Peça pelo site e aproveite.</p><span>© Fast Pizza</span><div className="developer-credit">Desenvolvido por <strong>{developer.name}</strong><a href={`https://wa.me/${developer.whatsapp}`} target="_blank" rel="noreferrer" aria-label={`Falar com ${developer.name} pelo WhatsApp`}>WhatsApp · {developer.label}</a></div><Link className="admin-footer-link" to="/admin">Acesso da equipe</Link></footer>;
}
