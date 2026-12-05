import Brand from "./Brand";

function Navbar({ isCatalog, currentUser, sessionLoading, onLogout, onOpenLogin, cartCount, onOpenCart }) {
  return (
    <header className="navbar">
      <Brand />

      <nav className="nav-links" aria-label="Navegación principal">
        <a href="/" aria-current={isCatalog ? undefined : "page"}>Inicio</a>
        <a href="/productos" aria-current={isCatalog ? "page" : undefined}>Productos</a>
        <a href="/#categorias">Categorías</a>
        <a href="/#nosotros">Nosotros</a>
        <a href="#ayuda">Ayuda</a>
      </nav>

      <div className="nav-actions">
        <a className="nav-search" href="/productos#buscar-productos"
          onClick={() => isCatalog && document.getElementById("buscar-productos")?.focus({ preventScroll: true })}>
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
