import { useEffect, useRef, useState } from "react";
import { createCheckout, getCheckoutAvailability, getCheckoutStatus } from "../services/api";
import { formatPrice } from "../utils/format";
import Brand from "./Brand";

const statusMessages = {
  pending: ["Pago pendiente", "Estamos esperando la confirmación de Mercado Pago."],
  paid: ["Pago confirmado", "Recibimos el pago de tu pedido."],
  test_paid: ["Pago de prueba confirmado", "Mercado Pago confirmó la operación de prueba."],
  rejected: ["Pago sin aprobar", "Puedes volver al carrito e intentarlo de nuevo."],
  expired: ["Sesión de pago vencida", "Vuelve al carrito para iniciar un nuevo pago."],
  refunded: ["Pago revertido", "Mercado Pago registró la reversión del cobro."],
  paid_review: ["Pago recibido", "El pedido requiere una revisión de disponibilidad."],
};

const paymentMethods = [
  { id: "credit", icon: "/payments/checkout-credito.png", name: "Tarjeta de crédito", details: "Visa, Mastercard y otras tarjetas habilitadas" },
  { id: "debit", icon: "/payments/checkout-debito.png", name: "Tarjeta de débito", details: "Paga con tu tarjeta de débito" },
  { id: "yape", icon: "/payments/checkout-yape.png", name: "Yape", details: "Paga en soles desde tu billetera" },
];

const exampleDelivery = { address: "Av. Ejemplo 123", district: "Miraflores", city: "Lima" };

export default function CheckoutPanel({ cart, auth, orderId, onExit, onComplete }) {
  const [available, setAvailable] = useState(null);
  const [availabilityError, setAvailabilityError] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refreshCount, setRefreshCount] = useState(0);
  const [step, setStep] = useState(orderId ? 2 : 1);
  const [method, setMethod] = useState("");
  const [demoApproved, setDemoApproved] = useState(false);
  const [rememberCard, setRememberCard] = useState(false);
  const [delivery, setDelivery] = useState({ address: "", district: "", city: "" });
  const dialogRef = useRef(null);
  const demoDoneRef = useRef(null);
  const requestId = useRef(null);
  const sending = useRef(false);
  const token = auth.authToken;

  useEffect(() => {
    if (demoApproved) demoDoneRef.current?.focus();
  }, [demoApproved]);

  useEffect(() => {
    if (orderId) return;
    let active = true;
    getCheckoutAvailability()
      .then(({ enabled }) => { if (active) setAvailable(enabled && window.location.protocol === "https:"); })
      .catch((err) => { if (active) { setAvailable(false); setAvailabilityError(err.message); } });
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
      dialogRef.current?.close();
      auth.openAuth("login");
      return;
    }
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      requestId.current ??= crypto.randomUUID();
      const items = cart.cart.map(({ id, quantity }) => ({ product_id: id, quantity }));
      const { checkout_url: url } = await createCheckout(token, requestId.current, items, delivery);
      window.location.assign(url);
    } catch (err) {
      setError(err.message);
      setBusy(false);
      sending.current = false;
    }
  }

  function updateDelivery(field, value) {
    requestId.current = null;
    setDelivery((current) => ({ ...current, [field]: value }));
  }

  function updateQuantity(id, change) {
    requestId.current = null;
    cart.updateQuantity(id, change);
  }

  function advanceDelivery(event) {
    event.preventDefault();
    const details = Object.fromEntries(Object.entries(delivery).map(([key, value]) => [key, value.trim()]));
    if (!details.address || !details.district || !details.city) return;
    setDelivery(details);
    setStep(2);
  }

  function openPayment() {
    setDemoApproved(false);
    setRememberCard(false);
    dialogRef.current?.showModal();
  }

  const [statusTitle, statusDescription] = statusMessages[order?.status] ?? [
    "Estado de tu pago",
    token ? "Consultando tu pedido…" : "Inicia sesión para consultar tu pedido.",
  ];

  if (!orderId && cart.cart.length === 0) {
    return (
      <CheckoutLayout onExit={onExit}>
        <section className="checkout-card checkout-empty">
          <h1>Tu carrito está vacío</h1>
          <p>Agrega un producto para continuar con tu compra.</p>
          <button className="primary-button" onClick={onExit}>Ver catálogo</button>
        </section>
      </CheckoutLayout>
    );
  }

  return (
    <CheckoutLayout onExit={onExit}>
      <div className="checkout-heading">
        <h1>Finaliza tu compra</h1>
        <ol className="checkout-steps" aria-label="Pasos de la compra">
          {["Carrito", "Entrega", "Pago"].map((label, index) => (
            <li key={label} className={index <= step ? "checkout-step-active" : ""}>
              <button type="button" disabled={index > step || Boolean(orderId)}
                aria-current={index === step ? "step" : undefined} onClick={() => setStep(index)}>
                <span>{index + 1}</span>{label}
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="checkout-grid">
        <div className="checkout-main">
          {orderId ? (
            <section className="checkout-card checkout-status" aria-live="polite">
              <h2>{statusTitle}</h2>
              {(!error || order) && <p>{statusDescription}</p>}
              {error && <p role="alert" className="checkout-error">{error}</p>}
              {!token && <button className="primary-button" onClick={() => auth.openAuth("login")}>Iniciar sesión</button>}
              {token && (order?.status === "pending" || error) && (
                <button className="primary-button" onClick={() => { setError(""); setRefreshCount((count) => count + 1); }}>
                  Actualizar estado
                </button>
              )}
              {order?.status === "paid"
                ? <button className="primary-button" onClick={() => onComplete(order.items)}>Finalizar compra</button>
                : <button className="checkout-back" onClick={onExit}>Volver a la tienda</button>}
            </section>
          ) : step === 0 ? (
            <section className="checkout-card">
              <h2>Tu carrito</h2>
              <ul className="checkout-cart-list">
                {cart.cart.map((item) => (
                  <li key={item.id}>
                    <div>
                      <strong>{item.name}</strong>
                      <p>{formatPrice(item.price)} por unidad</p>
                    </div>
                    <div className="quantity-controls">
                      <button type="button" aria-label={`Quitar una unidad de ${item.name}`} onClick={() => updateQuantity(item.id, -1)}>−</button>
                      <span>{item.quantity}</span>
                      <button type="button" aria-label={`Agregar una unidad de ${item.name}`}
                        disabled={item.quantity >= Number(item.stock)} onClick={() => updateQuantity(item.id, 1)}>+</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : step === 1 ? (
            <section className="checkout-card">
              <h2>Datos de entrega</h2>
              <p>Ingresa el destino para el envío a domicilio.</p>
              <form id="delivery-form" className="checkout-fields" onSubmit={advanceDelivery}>
                <label>Dirección<input name="address" required maxLength={200} value={delivery.address}
                  autoComplete="street-address" placeholder="Calle, número y departamento"
                  onChange={(event) => updateDelivery("address", event.target.value)} /></label>
                <label>Distrito<input name="district" required maxLength={80} value={delivery.district}
                  autoComplete="address-level3" placeholder="Distrito de entrega"
                  onChange={(event) => updateDelivery("district", event.target.value)} /></label>
                <label>Ciudad<input name="city" required maxLength={80} value={delivery.city}
                  autoComplete="address-level2" placeholder="Ciudad de entrega"
                  onChange={(event) => updateDelivery("city", event.target.value)} /></label>
                {available === false && (
                  <button type="button" className="checkout-back" onClick={() => setDelivery(exampleDelivery)}>
                    Usar dirección de ejemplo
                  </button>
                )}
              </form>
            </section>
          ) : (
            <>
              <div className="checkout-delivery-strip">
                <div><strong>Entrega a domicilio</strong><p>{delivery.address}, {delivery.district}, {delivery.city}</p></div>
                <button className="checkout-back" onClick={() => setStep(1)}>Editar</button>
              </div>
              <section className="checkout-card">
                <fieldset className="checkout-payment-options">
                  <legend>Elige un medio de pago</legend>
                  {paymentMethods.map((option) => (
                    <label key={option.id} className={`checkout-method ${method === option.id ? "checkout-method-selected" : ""}`}>
                      <input type="radio" name="payment-method" value={option.id}
                        checked={method === option.id} onChange={() => setMethod(option.id)} />
                      <img className="checkout-method-icon" src={option.icon} alt="" width="44" height="38" />
                      <span><strong>{option.name}</strong><small>{option.details}</small></span>
                    </label>
                  ))}
                </fieldset>
              </section>
            </>
          )}
        </div>
        {!orderId && <aside className="checkout-card checkout-receipt">
          <h2>Resumen de tu compra</h2>
          {cart.cart.length > 0 && (
            <>
              <details className="checkout-breakdown" open>
                <summary><span>Productos ({cart.cartCount})</span><strong>{formatPrice(cart.cartTotal)}</strong></summary>
                <ul>
                  {cart.cart.map((item) => (
                    <li key={item.id}><span>{item.quantity} × {item.name}</span>
                      <span>{formatPrice(Number(item.price) * item.quantity)}</span></li>
                  ))}
                </ul>
              </details>
              <div className="checkout-receipt-row"><span>Entrega</span><span>Por confirmar</span></div>
              <div className="checkout-total"><span>Total de productos</span><strong>{formatPrice(cart.cartTotal)}</strong></div>
            </>
          )}
          {!orderId && step === 0 && <button className="primary-button" onClick={() => setStep(1)}>Continuar a entrega</button>}
          {!orderId && step === 1 && <button className="primary-button" type="submit" form="delivery-form">Continuar a pago</button>}
          {!orderId && step === 2 && (
            <>
              <button className="primary-button" disabled={!method || available === null}
                onClick={openPayment}>
                Continuar
              </button>
              {available === false && <p className="checkout-note">Modo demo. Prueba el pago sin realizar un cobro.</p>}
              {availabilityError && <p role="status" className="checkout-error">{availabilityError}</p>}
            </>
          )}
        </aside>}
      </div>
      <dialog ref={dialogRef} className="checkout-dialog" aria-labelledby="checkout-dialog-title" onCancel={(event) => { if (busy) event.preventDefault(); }}>
        <div className="checkout-dialog-header">
          <h2 id="checkout-dialog-title">
            {demoApproved ? "Pago simulado aprobado" : method === "yape" ? "Pagar con Yape" : "Pagar con tarjeta"}
          </h2>
          <button type="button" aria-label="Cerrar pago" disabled={busy} onClick={() => dialogRef.current?.close()}>×</button>
        </div>
        <div className="checkout-dialog-body">
          <div className="checkout-total"><span>Total de productos</span><strong>{formatPrice(cart.cartTotal)}</strong></div>
          {demoApproved ? (
            <>
              <div className="checkout-demo-success" role="status">
                <span aria-hidden="true">✓</span>
                <div>
                  <strong>{paymentMethods.find((option) => option.id === method)?.name} · Demo</strong>
                  <p>La simulación terminó. No se hizo ningún cargo ni se creó un pedido.</p>
                </div>
              </div>
              <button type="button" className="primary-button" ref={demoDoneRef} onClick={() => dialogRef.current?.close()}>
                Probar otro medio
              </button>
            </>
          ) : available === false ? (
            <div className={method === "yape" ? "checkout-yape-demo" : undefined}>
              <p>Modo demo. Los campos muestran datos de ejemplo.</p>
              <div className="checkout-fields checkout-preview-fields" aria-label="Campos de ejemplo">
                {method === "yape" ? (
                  <>
                    <label className="checkout-wide">
                      Ingresa tu celular Yape
                      <input type="tel" disabled placeholder="999 000 000" />
                    </label>
                    <div className="checkout-wide checkout-yape-code">
                      <label htmlFor="yape-demo-code">Código de aprobación</label>
                      <small id="yape-code-help">En Yape, abre «Aprobar compras» para encontrar el código.</small>
                      <input id="yape-demo-code" inputMode="numeric" aria-describedby="yape-code-help" disabled placeholder="000 000" />
                    </div>
                  </>
                ) : (
                  <>
                    <label className="checkout-wide">Número de tarjeta<input disabled placeholder="•••• •••• •••• ••••" /></label>
                    <label>Vencimiento<input disabled placeholder="MM/AA" /></label>
                    <label>CVV<input disabled placeholder="•••" /></label>
                    <label>Nombre<input disabled placeholder="Ana" /></label>
                    <label>Apellido<input disabled placeholder="Ejemplo" /></label>
                    <label className="checkout-wide">Correo electrónico<input type="email" disabled placeholder="ana@example.com" /></label>
                    <label className="checkout-wide checkout-remember-card">
                      <input type="checkbox" checked={rememberCard} onChange={(event) => setRememberCard(event.target.checked)} />
                      <span>Recordar tarjeta <small>La demo no guarda los datos de la tarjeta.</small></span>
                    </label>
                  </>
                )}
              </div>
              <button type="button" className="primary-button checkout-demo-button" onClick={() => setDemoApproved(true)}>
                {method === "yape" ? "Yapear en demo" : "Simular pago de"} {formatPrice(cart.cartTotal)}
              </button>
              {method === "yape" && <img className="checkout-yape-logo" src="/payments/checkout-yape.png" alt="Yape" width="48" height="48" />}
            </div>
          ) : (
            <>
              <p>Elige tu medio de pago y completa la operación en Mercado Pago.</p>
              {error && <p role="alert" className="checkout-error">{error}</p>}
              <button type="button" className="primary-button" disabled={available !== true || busy || auth.sessionLoading} onClick={pay}>
                {busy ? "Abriendo Mercado Pago…" : auth.currentUser ? "Continuar a Mercado Pago" : "Iniciar sesión para pagar"}
              </button>
            </>
          )}
        </div>
      </dialog>
    </CheckoutLayout>
  );
}

function CheckoutLayout({ onExit, children }) {
  return (
    <div className="checkout-page">
      <header className="checkout-page-header">
        <Brand />
        <button type="button" className="checkout-back" onClick={onExit}>← Volver a la tienda</button>
      </header>
      <main className="checkout-content">{children}</main>
    </div>
  );
}
