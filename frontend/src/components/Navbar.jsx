import Brand from "./Brand";

function Navbar({ currentUser, sessionLoading, onLogout, onOpenLogin, cartCount, onOpenCart }) {
  return (
    <header className="navbar">
      <Brand href="#inicio" />

      <nav className="nav-links" aria-label="Navegación principal">
        <a href="#inicio">Inicio</a>
        <a href="#categorias">Categorías</a>
        <a href="#productos">Catálogo</a>
        <a href="#nosotros">Nosotros</a>
        <a href="#ayuda">Ayuda</a>
      </nav>

      <div className="nav-actions">
        <a className="nav-search" href="#buscar-productos"
          onClick={() => document.getElementById("buscar-productos")?.focus({ preventScroll: true })}>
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
