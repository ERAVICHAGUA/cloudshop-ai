import { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../services/api";

function renderMarkdownBold(text) {
  const parts = text.split(/\*\*(.+?)\*\*/g);
  return parts.map((part, index) =>
    index % 2 === 1 ? <strong key={index}>{part}</strong> : part
  );
}

function ChatWidget({ open, onToggle, products = [], onAddToCart, onOpenCart }) {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "¡Hola! Soy el asistente de Voltrenia Tech. Pregúntame sobre productos, métodos de pago o cualquier duda sobre la tienda.",
    },
  ]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function handleAddToCart(product) {
    onAddToCart(product);
    onOpenCart();
  }

  async function handleSend(event) {
    event.preventDefault();

    const text = input.trim();
    if (!text || sending) return;

    // Capturar historial ANTES de agregar el mensaje actual
    // Solo mandamos turnos user/assistant completos (sin el mensaje de bienvenida inicial)
    const history = messages
      .filter((m) => m.role === "user" || (m.role === "assistant" && m.text && !m.text.includes("Soy el asistente")))
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setSending(true);

    try {
      const data = await sendChatMessage(text, history);

      // Auto-add: si la IA devuelve IDs para agregar al carrito, los agrega silenciosamente
      if (data.add_to_cart?.length > 0) {
        const toAdd = products.filter((p) => data.add_to_cart.includes(p.id));
        toAdd.forEach((p) => onAddToCart(p));
        if (toAdd.length > 0) onOpenCart();
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.answer, products: data.products, autoAdded: data.add_to_cart ?? [] },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `Ups, hubo un error: ${err.message}` },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="chat-toggle"
        onClick={onToggle}
        aria-label={open ? "Cerrar asistente de Voltrenia Tech" : "Abrir asistente de Voltrenia Tech"}
        aria-expanded={open}
      >
        {open ? "✕" : "💬"}
      </button>

      {open && (
        <div className="chat-panel">
          <div className="chat-header">
            <strong>Asistente de Voltrenia Tech</strong>
          </div>

          <div className="chat-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`chat-bubble chat-bubble-${message.role}`}
              >
                <p>{renderMarkdownBold(message.text)}</p>

                {message.products?.length > 0 && (
                  <ul className="chat-products">
                    {message.products.map((product) => {
                      const wasAutoAdded = message.autoAdded?.includes(product.id);
                      return (
                        <li key={product.id} className="chat-product-item">
                          <span>
                            <strong>{product.name}</strong> — S/{" "}
                            {product.price.toFixed(2)}
                          </span>
                          {wasAutoAdded ? (
                            <span className="chat-added-badge">✓ Agregado</span>
                          ) : (
                            <button
                              type="button"
                              className="chat-add-btn"
                              onClick={() => handleAddToCart(product)}
                            >
                              + Carrito
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ))}

            {sending && (
              <div className="chat-bubble chat-bubble-assistant">
                <p>Escribiendo…</p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input-row" onSubmit={handleSend}>
            <input
              type="text"
              placeholder="Escribe tu pregunta..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
              disabled={sending}
            />
            <button type="submit" disabled={sending || !input.trim()}>
              Enviar
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default ChatWidget;
