function Hero() {
  return (
    <section className="hero-section" id="inicio">
      <div className="hero-content">
        <span className="eyebrow">TU TIENDA DE TECNOLOGÍA</span>
        <h1>
          Descubre tecnología para
          <span> mejorar tu mundo.</span>
        </h1>
        <p>
          Explora dispositivos y accesorios tecnológicos en una experiencia de
          compra simple, moderna e inteligente.
        </p>
        <a href="#productos" className="primary-button">
          Explorar productos →
        </a>
      </div>

      <div className="hero-visual">
        <div className="hero-brand">
          <img src="/cloudshop-logo.svg" width="144" height="144" alt="" />
          <strong>CloudShop <span>AI</span></strong>
        </div>
      </div>
    </section>
  );
}

export default Hero;
