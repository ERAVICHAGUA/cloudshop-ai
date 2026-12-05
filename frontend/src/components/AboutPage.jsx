import { categoryList, productImages } from "../data/products";

const buyingGuides = [
  {
    title: "Arma tu PC con una base compatible",
    text: "Empieza por el procesador y verifica el socket y el tipo de memoria que admite la placa base.",
    link: "/productos?categoria=Procesadores",
    action: "Ver procesadores",
  },
  {
    title: "Mejora tu equipo por etapas",
    text: "Si te falta espacio, revisa qué conexiones de almacenamiento admite tu equipo antes de elegir un SSD.",
    link: "/productos?categoria=Almacenamiento",
    action: "Ver almacenamiento",
  },
  {
    title: "Haz tu escritorio más cómodo",
    text: "Compara el tamaño y los puertos de un monitor, y elige periféricos que se adapten a tu espacio.",
    link: "/productos?categoria=Perif%C3%A9ricos",
    action: "Ver periféricos",
  },
];

export default function AboutPage({ products }) {
  return (
    <div className="voltrenia-about-page">
      <section className="about-page-hero" aria-labelledby="about-page-title">
        <nav className="page-breadcrumb" aria-label="Ruta de navegación">
          <a href="/">Inicio</a><span aria-current="page">Nosotros</span>
        </nav>
        <div className="about-page-hero-grid">
          <div className="about-page-hero-text">
            <p>Sobre Voltrenia Tech</p>
            <h1 id="about-page-title">Un equipo a <em>tu medida.</em></h1>
            <p>Reunimos componentes, pantallas y accesorios para que puedas elegir qué actualizar en tu equipo y armarlo a tu ritmo.</p>
            <a className="primary-button" href="/categorias">Explorar categorías <span aria-hidden="true">↗</span></a>
          </div>
          <img className="about-page-hero-image" src="/products/portada-componentes.jpg"
            alt="Procesador, memoria RAM, tarjeta gráfica y placa base" fetchPriority="high" />
        </div>
        <dl className="about-page-facts">
          {products.length > 0 && <div><dt>Productos en el catálogo</dt><dd>{products.length}</dd></div>}
          <div><dt>Categorías para explorar</dt><dd>{categoryList.length - 1}</dd></div>
          <div><dt>Moneda del catálogo</dt><dd>S/ <small>Soles</small></dd></div>
        </dl>
      </section>

      <section className="about-page-purpose" aria-labelledby="about-purpose-title">
        <div>
          <h2 id="about-purpose-title">Elegir bien empieza comparando.</h2>
          <p>Desde una computadora para estudiar hasta un escritorio para jugar, cada equipo tiene necesidades distintas. En el catálogo puedes filtrar por categoría y precio, ver el stock y revisar las características de cada producto.</p>
          <a href="/productos">Ver todos los productos <span aria-hidden="true">↗</span></a>
        </div>
        <div className="about-page-purpose-photo">
          <img src={productImages["Teclado Redragon Kumara"]} alt="Teclado mecánico del catálogo" loading="lazy" />
        </div>
      </section>

      <section className="about-page-guides" aria-labelledby="about-guides-title">
        <h2 id="about-guides-title">Por dónde empezar</h2>
        <div className="landing-guides">
          {buyingGuides.map(({ title, text, link, action }) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
              <a href={link}>{action} <span aria-hidden="true">↗</span></a>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
