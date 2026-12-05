import { useState } from "react";
import { formatPrice } from "../utils/format";
import CheckoutPanel from "./CheckoutPanel";

function CartPanel({
  cart, cartCount, cartTotal, auth, orderId,
  onDismissOrder, onCompleteOrder, onClose, onUpdateQuantity, onRemove,
}) {
  const [reviewing, setReviewing] = useState(false);
  const checkout = reviewing || Boolean(orderId);

  return (
    <div className="cart-overlay" onClick={onClose}>
      <aside className="cart-panel" onClick={(event) => event.stopPropagation()}>
        <div className="cart-header">
          <h2>{checkout ? "Pago en línea" : `Mi carrito (${cartCount})`}</h2>
          <button className="close-cart" onClick={onClose} aria-label="Cerrar carrito">
            ✕
          </button>
        </div>

        {checkout ? (
          <CheckoutPanel
            cart={cart}
            total={cartTotal}
            auth={auth}
            orderId={orderId}
            onBack={() => {
              setReviewing(false);
              onDismissOrder();
            }}
            onComplete={onCompleteOrder}
          />
        ) : (
          <>
          <div className="cart-items">
              {cart.length === 0 ? (
                <p>Tu carrito está vacío.</p>
              ) : (
                cart.map((item) => (
                  <div className="cart-item" key={item.id}>
                    <div className="cart-item-info">
                      <strong>{item.name}</strong>
                      <p>{formatPrice(item.price)} por unidad</p>

                      <div className="quantity-controls">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          aria-label={`Disminuir cantidad de ${item.name}`}
                        >
                          −
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          disabled={item.quantity >= Number(item.stock)}
                          aria-label={`Aumentar cantidad de ${item.name}`}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    <div className="cart-item-actions">
                      <strong>{formatPrice(Number(item.price) * item.quantity)}</strong>

                      <button type="button" onClick={() => onRemove(item.id)}>
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="cart-footer">
              <div className="cart-total">
                <span>Total estimado</span>
                <strong>{formatPrice(cartTotal)}</strong>
              </div>
              {cart.length > 0 ? (
                <button className="primary-button" onClick={() => setReviewing(true)}>Ir a pagar</button>
              ) : (
                <button className="primary-button" onClick={onClose}>Seguir comprando</button>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

export default CartPanel;
