async function loadOrders() {
  const loading = document.getElementById("loading");
  const list = document.getElementById("orders-list");
  const alertEl = document.getElementById("alert");

  const user = await getCurrentUser();
  if (!user) {
    loading.classList.add("hidden");
    list.innerHTML = `
      <div class="empty-state">
        <h2>Please log in</h2>
        <p>Sign in to view your order history.</p>
        <a href="/login.html" class="btn btn-primary" style="margin-top:1rem">Login</a>
      </div>
    `;
    return;
  }

  try {
    const data = await api("/history");
    loading.classList.add("hidden");

    if (!data.orders.length) {
      list.innerHTML = `
        <div class="empty-state">
          <h2>No orders yet</h2>
          <p>Your past orders will appear here.</p>
          <a href="/shop.html" class="btn btn-primary" style="margin-top:1rem">Shop now</a>
        </div>
      `;
      return;
    }

    list.innerHTML = "";
    data.orders.forEach((order) => {
      const card = document.createElement("article");
      card.className = "order-card";
      const date = order.created_at
        ? new Date(order.created_at).toLocaleDateString()
        : "";
      const itemsHtml = order.items
        .map((i) => `<li>${i.product_name} × ${i.quantity} — ${formatPrice(i.price * i.quantity)}</li>`)
        .join("");

      card.innerHTML = `
        <div class="order-card-header">
          <div>
            <strong>Order #${order.id}</strong>
            <span style="color:var(--muted);margin-left:0.5rem">${date}</span>
          </div>
          <span class="order-status">${order.status}</span>
        </div>
        <ul class="order-items">${itemsHtml}</ul>
        <p style="margin-top:0.75rem;font-weight:600">Total: ${formatPrice(order.total)}</p>
      `;
      list.appendChild(card);
    });
  } catch (err) {
    loading.textContent = "Failed to load orders.";
    showAlert(alertEl, err.message);
  }
}

document.addEventListener("DOMContentLoaded", loadOrders);
