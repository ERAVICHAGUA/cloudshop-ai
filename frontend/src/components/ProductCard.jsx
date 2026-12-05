import { formatPrice } from "../utils/format";

function ProductCard({ product, image, category, cartQuantity, onViewDetails, onAddToCart }) {
  const available = Number(product.stock) > 0;
  const maxReached = available && cartQuantity >= Number(product.stock);

  return (
    <article className="product-card">
      <div className="product-image">
        {image ? (
          <img
            src={image}
            alt={product.name}
            className="product-photo"
            loading="lazy"
          />
        ) : (
          <span className="product-placeholder">⌘</span>
        )}

        <span className="product-label">TECH</span>
      </div>

      <button
        type="button"
        className="product-view-button"
        onClick={() => onViewDetails(product)}
      >
        Ver detalles
      </button>

      <div className="product-details">
        <span className="product-category">{category ?? "Tecnología"}</span>
        <h3>{product.name}</h3>
        <p className="product-description">
          {product.description || "Producto tecnológico"}
        </p>

        <div className="product-meta">
          <strong>{formatPrice(product.price)}</strong>
          <span>
            {available ? `${product.stock} disponibles` : "Agotado"}
          </span>
        </div>

        <button
          className="add-button"
          disabled={!available || maxReached}
          onClick={() => onAddToCart(product)}
        >
          {!available
            ? "Agotado"
            : maxReached
            ? "Stock máximo"
            : "Agregar al carrito +"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
