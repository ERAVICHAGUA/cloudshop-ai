function Benefits({ onOpenChat }) {
  return (
    <section className="benefits" aria-label="Servicios de la tienda">
      <div>
        <span className="benefit-icon" aria-hidden="true">◇</span>
        <strong>Componentes y periféricos</strong>
        <small>Encuentra las piezas para tu equipo.</small>
      </div>
      <div>
        <span className="benefit-icon" aria-hidden="true">↗</span>
        <strong>Precios en soles</strong>
        <small>Revisa los importes en tu carrito.</small>
      </div>
      <div>
        <span className="benefit-icon" aria-hidden="true">✦</span>
        <strong>Asistente de compra</strong>
        <button className="store-link" type="button" onClick={onOpenChat}>Consultar al asistente</button>
      </div>
    </section>
  );
}

export default Benefits;
