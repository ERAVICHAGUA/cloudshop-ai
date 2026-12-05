import { useState } from "react";
import { sendChatMessage } from "../services/api";

function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "¡Hola! Soy el asistente de CloudShop AI. Pregúntame sobre nuestros productos.",
    },
  ]);

  async function handleSend(event) {
    event.preventDefault();

    const text = input.trim();

    if (!text || sending) {
      return;
    }

    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setSending(true);

    try {
      const data = await sendChatMessage(text);

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.answer, products: data.products },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: `Error: ${err.message}` },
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
        onClick={() => setOpen((v) => !v)}
        aria-label="Abrir asistente de CloudShop"
      >
        {open ? "✕" : "💬"}
      </button>

      {open && (
        <div className="chat-panel">
          <div className="chat-header">
            <strong>Asistente CloudShop</strong>
          </div>

          <div className="chat-messages">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`chat-bubble chat-bubble-${message.role}`}
              >
                <p>{message.text}</p>

                {message.products?.length > 0 && (
                  <ul className="chat-products">
                    {message.products.map((product) => (
                      <li key={product.id}>
                        <strong>{product.name}</strong> — S/{" "}
                        {product.price.toFixed(2)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            {sending && (
              <div className="chat-bubble chat-bubble-assistant">
                <p>Escribiendo…</p>
              </div>
            )}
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
