import ProductCard from "./ProductCard";
import { productCategories, productImages } from "../data/products";
import { formatPrice } from "../utils/format";

const pickedNames = [
  "Laptop Lenovo IdeaPad",
  "Monitor Samsung 24",
  "Teclado Redragon Kumara",
  "SSD Kingston 1TB",
  "Hub USB-C 6 en 1",
  "Mouse Logitech M185",
];

export default function LandingHighlights({ products, cart, onViewDetails, onAddToCart }) {
  const featured = products.find((product) => product.name === "Audifonos JBL Tune 520BT");
  const picked = pickedNames.map((name) => products.find((product) => product.name === name)).filter(Boolean);

  return (
    <>
      {featured && (
        <section className="landing-feature" aria-labelledby="landing-feature-title">
          <div className="landing-feature-photo">
            <img src={productImages[featured.name]} alt={featured.name} loading="lazy" />
          </div>
          <div className="landing-feature-content">
            <h2 id="landing-feature-title">JBL Tune 520BT</h2>
            <p>Audífonos Bluetooth para escuchar música, estudiar o trabajar sin cables.</p>
            <strong>{formatPrice(featured.price)}</strong>
            <button type="button" className="primary-button" onClick={() => onViewDetails(featured)}>
              Ver JBL Tune 520BT
            </button>
          </div>
        </section>
      )}
      {picked.length > 0 && (
        <section className="landing-picks" id="productos" aria-labelledby="landing-picks-title">
          <div className="landing-section-heading">
            <h2 id="landing-picks-title">Productos destacados</h2>
            <a href="/productos">Ver todos <span aria-hidden="true">↗</span></a>
          </div>
          <div className="product-grid">
            {picked.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                image={productImages[product.name]}
                category={productCategories[product.name]}
                cartQuantity={cart.find((item) => item.id === product.id)?.quantity ?? 0}
                onViewDetails={onViewDetails}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
