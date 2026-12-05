import { categoryList, productCategories, productImages } from "../data/products";

const visualCategories = [
  { label: "Laptops", product: "Laptop Lenovo IdeaPad", tone: "violet" },
  { label: "Periféricos", product: "Teclado Redragon Kumara", tone: "blue" },
  { label: "Audio", product: "Audifonos JBL Tune 520BT", tone: "rose" },
  { label: "Accesorios", product: "Hub USB-C 6 en 1", tone: "sand" },
];

const popularCategories = ["Celulares", "Tablets", "Wearables", "Procesadores", "Tarjetas gráficas", "Memoria RAM", "Almacenamiento"];
const descriptions = {
  Celulares: "iPhone y Android con distintas opciones de cámara y pantalla.",
  Tablets: "Pantallas portátiles para estudiar, leer y ver contenido.",
  Wearables: "Pulseras para registrar actividad y consultar notificaciones.",
  Monitores: "Pantallas para estudio, trabajo y videojuegos.",
  Almacenamiento: "SSD internos, unidades portátiles y discos duros.",
  "Memoria RAM": "Módulos DDR4 y DDR5 para PC y laptops.",
  "Tarjetas gráficas": "Opciones con memoria dedicada para juegos y creación.",
  Procesadores: "Modelos AMD e Intel para distintas plataformas.",
  "Placas base": "El punto de partida para conectar los componentes de tu PC.",
  "Fuentes de poder": "Fuentes ATX para distintos niveles de consumo.",
  Refrigeración: "Disipadores, ventiladores y sistemas de refrigeración líquida.",
  Redes: "Routers, equipos mesh, adaptadores y switches.",
};

function categoryUrl(category) {
  return `/productos?categoria=${encodeURIComponent(category)}`;
}

export default function CategoryShowcase({ products, expanded = false }) {
  const counts = new Map();
  for (const { name } of products) {
    const category = productCategories[name];
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  const remainingCategories = categoryList.filter(
    (category) => category !== "Todas" && !visualCategories.some(({ label }) => label === category),
  );

  return (
    <section className="category-showcase" id="categorias" aria-labelledby="category-heading">
      {expanded && <nav className="page-breadcrumb" aria-label="Ruta de navegación"><a href="/">Inicio</a><span aria-current="page">Categorías</span></nav>}
      <div className="landing-section-heading">
        {expanded ? <h1 id="category-heading">Explora por categoría</h1> : <h2 id="category-heading">Compra por categoría</h2>}
        <a href={expanded ? "/productos" : "/categorias"}>
          {expanded ? "Ver todos los productos" : "Ver todas las categorías"} <span aria-hidden="true">↗</span>
        </a>
      </div>
      {expanded && <p className="directory-intro">Elige una familia de productos y entra al catálogo con el filtro aplicado.</p>}
      <div className="category-showcase-grid">
        {visualCategories.map(({ label, product, tone }) => {
          const count = counts.get(label) ?? 0;
          return (
            <a key={label} href={categoryUrl(label)} className={`category-tile category-tile-${tone}`}>
              <strong>{label}</strong>
              {products.length > 0 && <small>{count} {count === 1 ? "producto" : "productos"}</small>}
              <img src={productImages[product]} alt="" loading="lazy" />
              <span className="category-arrow" aria-hidden="true">↗</span>
            </a>
          );
        })}
      </div>
      {expanded ? (
        <section className="category-directory" aria-labelledby="directory-heading">
          <h2 id="directory-heading">Más categorías</h2>
          <div className="category-directory-grid">
            {remainingCategories.map((category) => (
              <a key={category} href={categoryUrl(category)}>
                <strong>{category}</strong>
                <span className="category-directory-description">{descriptions[category]}</span>
                {products.length > 0 && <small>{counts.get(category) ?? 0} en el catálogo</small>}
                <span className="category-arrow" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </section>
      ) : (
        <div className="component-links" aria-label="Categorías populares">
          {popularCategories.map((category) => (
            <a key={category} href={categoryUrl(category)}>{category} <span aria-hidden="true">↗</span></a>
          ))}
        </div>
      )}
    </section>
  );
}
