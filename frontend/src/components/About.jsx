import { productImages } from "../data/products";

function About({ onOpenChat, onOpenRegister, currentUser }) {
  return (
    <>
      <section className="landing-assistance" id="nosotros" aria-labelledby="landing-assistance-title">
        <div className="landing-assistance-art" aria-hidden="true">
          <div><img src={productImages["Monitor Samsung 24"]} alt="" loading="lazy" /></div>
          <div><img src={productImages["Teclado Redragon Kumara"]} alt="" loading="lazy" /></div>
          <div><img src={productImages["Mouse Logitech M185"]} alt="" loading="lazy" /></div>
        </div>
        <div className="landing-assistance-content">
          <h2 id="landing-assistance-title">¿Qué necesita tu equipo?</h2>
          <p>En Voltrenia Tech reunimos componentes, audio y accesorios. Pregunta al asistente por opciones, precios o disponibilidad.</p>
          <button type="button" className="primary-button" onClick={onOpenChat}>Consultar al asistente</button>
        </div>
      </section>
      <section className="landing-guides" aria-label="Guías de compra">
        <article>
          <h3>Arma tu PC</h3>
          <p>Empieza por el procesador y revisa el socket de la placa antes de elegir la memoria.</p>
          <a href="/productos?categoria=Procesadores">Ver procesadores ↗</a>
        </article>
        <article>
          <h3>Mejora tu escritorio</h3>
          <p>Encuentra monitores para trabajar, estudiar o jugar.</p>
          <a href="/productos?categoria=Monitores">Ver monitores ↗</a>
        </article>
        <article>
          <h3>Compra paso a paso</h3>
          <p>Agrega tus productos y revisa el importe antes de elegir el medio de pago.</p>
          <a href="/productos">Ir a Productos ↗</a>
        </article>
      </section>
      <section className="landing-account" aria-label="Tu cuenta en Voltrenia Tech">
        <div>
          <h2>{currentUser ? "Sigue explorando Voltrenia Tech" : "Crea tu cuenta en Voltrenia Tech"}</h2>
          <p>{currentUser ? "Encuentra más opciones para tu equipo en el catálogo." : "Inicia sesión con tu cuenta para continuar tus compras."}</p>
        </div>
        {currentUser ? <a className="primary-button" href="/productos">Ver productos</a>
          : <button type="button" className="primary-button" onClick={onOpenRegister}>Crear una cuenta</button>}
      </section>
    </>
  );
}

export default About;
