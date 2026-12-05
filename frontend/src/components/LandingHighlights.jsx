import ProductCard from "./ProductCard";
import ProductPhoto from "./ProductPhoto";
import { featuredProductNames, productCategories, productImages } from "../data/products";
import { formatPrice } from "../utils/format";

export default function LandingHighlights({ products, cart, onViewDetails, onAddToCart }) {
  const featured = products.find((product) => product.name === "Apple iPhone 15 128 GB");
  const picked = featuredProductNames.map((name) => products.find((product) => product.name === name)).filter(Boolean);

  return (
    <>
      {featured && (
        <section className="landing-feature" aria-labelledby="landing-feature-title">
          <div className="landing-feature-photo">
            <ProductPhoto image={productImages[featured.name]} name={featured.name} />
          </div>
          <div className="landing-feature-content">
            <h2 id="landing-feature-title">{featured.name}</h2>
            <p>{featured.description}</p>
            <strong>{formatPrice(featured.price)}</strong>
            <button type="button" className="primary-button" onClick={() => onViewDetails(featured)}>
              Ver detalles del iPhone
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
