import { productCategories, productImages } from "../data/products";

const visualCategories = [
  { label: "Laptops", product: "Laptop Lenovo IdeaPad", tone: "violet" },
  { label: "Periféricos", product: "Teclado Redragon Kumara", tone: "blue" },
  { label: "Audio", product: "Audifonos JBL Tune 520BT", tone: "rose" },
  { label: "Accesorios", product: "Hub USB-C 6 en 1", tone: "sand" },
];

const componentCategories = ["Procesadores", "Tarjetas gráficas", "Memoria RAM", "Almacenamiento"];

function categoryUrl(category) {
  return `/productos?categoria=${encodeURIComponent(category)}`;
}

export default function CategoryShowcase({ products }) {
  return (
    <section className="category-showcase" id="categorias" aria-labelledby="category-heading">
      <div className="landing-section-heading">
        <h2 id="category-heading">Compra por categoría</h2>
        <a href="/productos">Explorar el catálogo <span aria-hidden="true">↗</span></a>
      </div>
      <div className="category-showcase-grid">
        {visualCategories.map(({ label, product, tone }) => {
          const count = products.filter(({ name }) => productCategories[name] === label).length;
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
      <div className="component-links" aria-label="Componentes de PC">
        {componentCategories.map((category) => (
          <a key={category} href={categoryUrl(category)}>{category} <span aria-hidden="true">↗</span></a>
        ))}
      </div>
    </section>
  );
}
