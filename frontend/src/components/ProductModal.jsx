import { formatPrice } from "../utils/format";
import { getProductDetails } from "../data/productDetails";
import { productCategories } from "../data/products";
import ProductPhoto from "./ProductPhoto";

function ProductModal({ product, image, cartQuantity, onClose, onAddToCart }) {
  const outOfStock = Number(product.stock) <= 0;
  const maxReached = cartQuantity >= Number(product.stock);
  const { specs, tip, source } = getProductDetails(product.name);
  const category = productCategories[product.name] ?? "Tecnología";

  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div
        className="product-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Detalles de ${product.name}`}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="product-modal-close"
          onClick={onClose}
          aria-label="Cerrar detalles"
        >
          ✕
        </button>

        <figure className="product-modal-figure">
          <div className="product-modal-image">
            <ProductPhoto image={image} name={product.name} eager />
          </div>
          {image && typeof image !== "string" && <figcaption>Imagen referencial</figcaption>}
        </figure>

        <div className="product-modal-info">
          <span className="eyebrow">Voltrenia Tech · {category}</span>

          <h2>{product.name}</h2>

          {product.description && (
            <section className="product-detail-section">
              <h3>Descripción</h3>
              <p>{product.description}</p>
            </section>
          )}
          {specs && (
            <dl className="product-detail-specs">
              {specs.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          )}
          {tip && (
            <section className="product-detail-section">
              <h3>Uso y compatibilidad</h3>
              <p>{tip}</p>
            </section>
          )}
          {source && <a className="product-detail-source" href={source} target="_blank" rel="noreferrer">Ficha del fabricante ↗</a>}

          <strong className="product-modal-price">
            {formatPrice(product.price)}
          </strong>

          <p>
            {product.stock > 0
              ? `${product.stock} unidades disponibles`
              : "Producto agotado"}
          </p>

          <button
            type="button"
            className="primary-button"
            disabled={outOfStock || maxReached}
            onClick={onAddToCart}
          >
            Agregar al carrito +
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductModal;
