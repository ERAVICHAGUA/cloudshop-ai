import { formatPrice } from "../utils/format";

function ProductModal({ product, image, cartQuantity, onClose, onAddToCart }) {
  const outOfStock = Number(product.stock) <= 0;
  const maxReached = cartQuantity >= Number(product.stock);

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

        <div className="product-modal-image">
          {image ? (
            <img src={image} alt={product.name} />
          ) : (
            <span className="product-placeholder">⌘</span>
          )}
        </div>

        <div className="product-modal-info">
          <span className="eyebrow">CLOUDSHOP AI · TECNOLOGÍA</span>

          <h2>{product.name}</h2>

          <p>{product.description}</p>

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
