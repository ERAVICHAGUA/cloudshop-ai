import { useEffect, useRef, useState } from "react";
import { createCheckout, getCheckoutAvailability, getCheckoutStatus } from "../services/api";
import { formatPrice } from "../utils/format";

const statusMessages = {
  pending: ["Pago pendiente", "Estamos esperando la confirmación de Mercado Pago."],
  paid: ["Pago confirmado", "Recibimos el pago de tu pedido."],
  test_paid: ["Pago de prueba confirmado", "Mercado Pago confirmó la operación de prueba."],
  rejected: ["Pago sin aprobar", "Puedes volver al carrito e intentarlo de nuevo."],
  expired: ["Sesión de pago vencida", "Vuelve al carrito para iniciar un nuevo pago."],
  refunded: ["Pago revertido", "Mercado Pago registró la reversión del cobro."],
  paid_review: ["Pago recibido", "El pedido requiere una revisión de disponibilidad."],
};

export default function CheckoutPanel({ cart, total, auth, orderId, onBack, onComplete }) {
  const [available, setAvailable] = useState(null);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const requestId = useRef(null);
  const sending = useRef(false);
  const token = auth.authToken;

  useEffect(() => {
    if (orderId) return;
    let active = true;
    getCheckoutAvailability()
      .then(({ enabled }) => { if (active) setAvailable(enabled); })
      .catch((err) => { if (active) { setAvailable(false); setError(err.message); } });
    return () => { active = false; };
  }, [orderId]);

  useEffect(() => {
    if (!orderId || !token) return;
    const controller = new AbortController();
    let timer;
    let attempts = 0;
    async function refresh() {
      try {
        const status = await getCheckoutStatus(token, orderId, controller.signal);
        if (controller.signal.aborted) return;
        setOrder(status);
        if (status.status === "pending" && ++attempts < 15) timer = setTimeout(refresh, 3000);
      } catch (err) {
        if (!controller.signal.aborted) setError(err.message);
      }
    }
    refresh();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [orderId, token, refreshCount]);

  async function pay() {
    if (!auth.currentUser) {
      auth.openAuth("login");
      return;
    }
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      requestId.current ??= crypto.randomUUID();
      const items = cart.map(({ id, quantity }) => ({ product_id: id, quantity }));
      const { checkout_url: url } = await createCheckout(token, requestId.current, items);
      window.location.assign(url);
    } catch (err) {
      setError(err.message);
      setBusy(false);
      sending.current = false;
    }
  }

  if (orderId) {
    const [title, description] = statusMessages[order?.status] ?? [
      "Estado de tu pago",
      token ? "Consultando tu pedido…" : "Inicia sesión para consultar tu pedido.",
    ];
    return (
      <section className="checkout-summary" aria-live="polite">
        <h3>{title}</h3>
        {(!error || order) && <p>{description}</p>}
        {error && <p role="alert" className="checkout-error">{error}</p>}
        {!token && <button className="primary-button" onClick={() => auth.openAuth("login")}>Iniciar sesión</button>}
        {token && (order?.status === "pending" || error) && (
          <button className="primary-button" onClick={() => { setError(""); setRefreshCount((count) => count + 1); }}>
            Actualizar estado
          </button>
        )}
        {order?.status === "paid" ? (
          <button className="primary-button" onClick={() => onComplete(order.items)}>Finalizar compra</button>
        ) : (
          <button className="checkout-back" onClick={onBack}>Volver al carrito</button>
        )}
      </section>
    );
  }

  return (
    <section className="checkout-summary">
      <h3>Resumen de compra</h3>
      <ul className="checkout-items">
        {cart.map((item) => (
          <li key={item.id}>
            <span>{item.quantity} × {item.name}</span>
            <strong>{formatPrice(item.price * item.quantity)}</strong>
          </li>
        ))}
      </ul>
      <div className="checkout-total">
        <span>Total estimado</span>
        <strong>{formatPrice(total)}</strong>
      </div>
      <div className="checkout-methods" aria-label="Medios de pago">
        <span>Tarjeta de crédito o débito</span>
        <span className="checkout-yape">Yape</span>
      </div>
      <p>Elige el medio de pago en Mercado Pago.</p>
      {available === false && !error && <p>El pago en línea aún no está habilitado.</p>}
      {error && <p role="alert" className="checkout-error">{error}</p>}
      <button type="button" className="primary-button" disabled={available !== true || busy || auth.sessionLoading} onClick={pay}>
        {busy ? "Abriendo Mercado Pago…" : auth.currentUser ? "Continuar a Mercado Pago" : "Iniciar sesión para pagar"}
      </button>
      <button className="checkout-back" disabled={busy} onClick={onBack}>Volver al carrito</button>
    </section>
  );
}
