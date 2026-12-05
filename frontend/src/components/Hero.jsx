function Hero() {
  return (
    <section className="hero-section" id="inicio">
      <div className="hero-content">
        <h1>Potencia <span>tu equipo.</span></h1>
        <p>Componentes para armar tu PC, periféricos para tu escritorio y tecnología para todos los días.</p>
        <a href="#productos" className="primary-button">
          Ver catálogo <span aria-hidden="true">↗</span>
        </a>
        <a className="hero-category-link" href="#categorias">Explorar categorías</a>
      </div>

      <div className="hero-visual">
        <img className="hero-component-photo" src="/products/portada-componentes.jpg"
          alt="Tarjeta gráfica, procesador, memoria RAM y placa base" fetchPriority="high" />
      </div>
    </section>
  );
}

export default Hero;
