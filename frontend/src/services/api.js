
const API_URL = "";

export async function getCheckoutAvailability() {
  const response = await fetch(`${API_URL}/api/checkout/availability`);
  if (!response.ok) throw new Error("No pudimos verificar la disponibilidad del pago.");
  return response.json();
}

export async function createCheckout(token, requestId, items, delivery) {
  return checkoutRequest("/api/checkout/", token, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ request_id: requestId, items, delivery }),
  });
}

export async function getCheckoutStatus(token, orderId, signal) {
  return checkoutRequest(`/api/checkout/orders/${encodeURIComponent(orderId)}`, token, { signal });
}

async function checkoutRequest(path, token, options) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : "No pudimos consultar el pago.");
  }
  return data;
}

// Obtener los productos del catálogo
export async function getProducts() {
  const response = await fetch(`${API_URL}/api/products/`);

  if (!response.ok) {
    throw new Error("Error al obtener productos");
  }

  return response.json();
}

// Registrar un nuevo usuario
export async function registerUser(userData) {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "No se pudo registrar el usuario"
    );
  }

  return data;
}

// Iniciar sesión y obtener el JWT
export async function loginUser(email, password) {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "No se pudo iniciar sesión"
    );
  }

  return data;
}

// Enviar un mensaje al asistente de compras (RAG)
export async function sendChatMessage(message, history = []) {
  const response = await fetch(`${API_URL}/api/chat/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message, history }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "No se pudo contactar al asistente"
    );
  }

  return data;
}

// Obtener el perfil del usuario autenticado
export async function getCurrentUser(token) {
  const response = await fetch(`${API_URL}/api/auth/me`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "No se pudo obtener el perfil"
    );
  }

  return data;
}
