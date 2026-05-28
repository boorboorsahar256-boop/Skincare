const API_BASE = "/api";

async function api(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

async function getCurrentUser() {
  try {
    const data = await api("/me");
    return data.user;
  } catch {
    return null;
  }
}

function formatPrice(price) {
  return `$${Number(price).toFixed(2)}`;
}

function showAlert(container, message, type = "error") {
  if (!container) return;
  const el = document.createElement("div");
  el.className = `alert alert-${type}`;
  el.textContent = message;
  container.innerHTML = "";
  container.appendChild(el);
}
