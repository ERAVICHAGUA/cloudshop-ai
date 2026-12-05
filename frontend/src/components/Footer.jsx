import Brand from "./Brand";

export default function Footer({ onOpenChat, onOpenCart, onOpenLogin, currentUser, onSelectCategory }) {
  return (
    <footer className="footer" id="ayuda">
      <div className="voltrenia-footer-grid">
        <div>
          <Brand href="#inicio" />
          <p>Componentes de PC, periféricos y accesorios.</p>
        </div>
        <div>
          <h2>Tienda</h2>
          <a href="#productos" onClick={() => onSelectCategory("Todas")}>Todos los productos</a>
          <a href="#categorias">Explorar categorías</a>
          <a href="#nosotros">Nosotros</a>
        </div>
        <div>
          <h2>Compra y ayuda</h2>
          {!currentUser && <button type="button" onClick={onOpenLogin}>Iniciar sesión</button>}
          <button type="button" onClick={onOpenCart}>Mi carrito</button>
          <button type="button" onClick={onOpenChat}>Asistente del catálogo</button>
        </div>
        <div className="footer-payment">
          <h2>Medios de pago</h2>
          <ul className="footer-payment-methods">
            <li><img src="/payments/visa.png" alt="Visa" width="42" height="42" loading="lazy" /></li>
            <li><img src="/payments/mastercard.png" alt="Mastercard" width="50" height="50" loading="lazy" /></li>
            <li className="footer-payment-yape"><img src="/payments/yape.png" alt="Yape" width="38" height="38" loading="lazy" /></li>
          </ul>
        </div>
      </div>
      <div className="voltrenia-footer-bottom">© {new Date().getFullYear()} Voltrenia Tech.</div>
    </footer>
  );
}
