function Navbar({ currentUser, sessionLoading, onLogout, onOpenLogin, cartCount, onOpenCart }) {
  return (
    <header className="navbar">
      <a className="brand" href="/">
        <span className="brand-icon">C</span>
        CloudShop <span className="brand-ai">AI</span>
      </a>

      <nav className="nav-links">
        <a href="#inicio">Inicio</a>
        <a href="#productos">Productos</a>
        <a href="#nosotros">Nosotros</a>
      </nav>

      <div className="nav-actions">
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
          🛒 Carrito <span className="cart-count">{cartCount}</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
