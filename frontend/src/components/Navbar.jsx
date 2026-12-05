import Brand from "./Brand";

const mainLinks = [
  ["/", "Inicio"],
  ["/productos", "Productos"],
  ["/categorias", "Categorías"],
  ["/nosotros", "Nosotros"],
];

function Navbar({ path, currentUser, sessionLoading, onLogout, onOpenLogin, cartCount, onOpenCart }) {
  return (
    <header className="navbar">
      <Brand />

      <nav className="nav-links" aria-label="Navegación principal">
        {mainLinks.map(([href, label]) => (
          <a key={href} href={href} aria-current={path === href ? "page" : undefined}>{label}</a>
        ))}
        <a href="#ayuda">Ayuda</a>
      </nav>

      <div className="nav-actions">
        <a className="nav-search" href="/productos#buscar-productos"
          onClick={() => path === "/productos" && document.getElementById("buscar-productos")?.focus({ preventScroll: true })}>
          Buscar
        </a>
        {sessionLoading ? null : currentUser ? (
          <div className="user-session">
            <span className="user-greeting">Hola, {currentUser.full_name}</span>

            <button type="button" className="logout-button" onClick={onLogout}>
              Cerrar sesión
            </button>
          </div>
        ) : (
          <button type="button" className="login-button" onClick={onOpenLogin}>
            Iniciar sesión
          </button>
        )}

        <button className="cart-button" onClick={onOpenCart} aria-label="Abrir carrito">
          Carrito <span className="cart-count">{cartCount}</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
