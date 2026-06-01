const ADMIN_API = "/api/admin";
const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

async function adminApi(path, options = {}) {
  const res = await fetch(`${ADMIN_API}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

async function requireAdmin() {
  try {
    const data = await adminApi("/me");
    document.getElementById("admin-name").textContent = data.user.full_name;
    return data.user;
  } catch {
    window.location.href = "/admin/login.html";
    return null;
  }
}

function showTab(name) {
  document.querySelectorAll(".admin-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.tab === name);
  });
  document.querySelectorAll(".admin-panel").forEach((p) => p.classList.add("hidden"));
  const panel = document.getElementById(`tab-${name}`);
  if (panel) panel.classList.remove("hidden");
}

function openEditProduct(p) {
  document.getElementById("e-id").value = p.id;
  document.getElementById("e-name").value = p.name;
  document.getElementById("e-price").value = p.price;
  document.getElementById("e-category").value = p.category;
  document.getElementById("e-skin-types").value = p.skin_types || "all";
  document.getElementById("e-stock").value = p.stock;
  document.getElementById("e-image").value = p.image_url || "";
  document.getElementById("e-description").value = p.description || "";
  showTab("edit-product");
}

async function loadAdminProducts() {
  const data = await adminApi("/products");
  const el = document.getElementById("admin-products-list");

  if (!data.products.length) {
    el.innerHTML = "<p>No products.</p>";
    return;
  }

  el.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr><th>ID</th><th>Name</th><th>Category</th><th>Skin types</th><th>Price</th><th>Stock</th><th></th></tr>
      </thead>
      <tbody>
        ${data.products.map((p) => `
          <tr>
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>${p.skin_types || "all"}</td>
            <td>${formatPrice(p.price)}</td>
            <td>${p.stock}</td>
            <td class="admin-actions">
              <button class="btn btn-outline btn-edit" data-id="${p.id}">Edit</button>
              <button class="btn btn-danger btn-delete" data-id="${p.id}">Delete</button>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;

  const byId = Object.fromEntries(data.products.map((p) => [String(p.id), p]));

  el.querySelectorAll(".btn-edit").forEach((btn) => {
    btn.addEventListener("click", () => openEditProduct(byId[btn.dataset.id]));
  });

  el.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this product?")) return;
      try {
        await adminApi(`/products/${btn.dataset.id}`, { method: "DELETE" });
        loadAdminProducts();
      } catch (err) {
        showAlert(document.getElementById("alert"), err.message);
      }
    });
  });
}

async function loadAdminOrders() {
  const data = await adminApi("/orders");
  const el = document.getElementById("admin-orders-list");

  if (!data.orders.length) {
    el.innerHTML = "<p>No orders yet.</p>";
    return;
  }

  el.innerHTML = data.orders.map((o) => `
    <article class="order-card">
      <div class="order-card-header">
        <div>
          <strong>Order #${o.id}</strong> — ${o.user_name || ""} (${o.user_email || ""})
        </div>
        <select class="order-status-select" data-id="${o.id}">
          ${ORDER_STATUSES.map((s) => `
            <option value="${s}" ${s === o.status ? "selected" : ""}>${s}</option>
          `).join("")}
        </select>
      </div>
      <ul class="order-items">
        ${o.items.map((i) => `<li>${i.product_name} × ${i.quantity} — ${formatPrice(i.price)}</li>`).join("")}
      </ul>
      <p><strong>Total:</strong> ${formatPrice(o.total)}</p>
    </article>
  `).join("");

  el.querySelectorAll(".order-status-select").forEach((select) => {
    select.addEventListener("change", async () => {
      try {
        await adminApi(`/orders/${select.dataset.id}/status`, {
          method: "PUT",
          body: JSON.stringify({ status: select.value }),
        });
        showAlert(document.getElementById("alert"), "Status updated", "success");
      } catch (err) {
        showAlert(document.getElementById("alert"), err.message);
        loadAdminOrders();
      }
    });
  });
}

document.querySelectorAll(".admin-tab").forEach((tab) => {
  tab.addEventListener("click", () => showTab(tab.dataset.tab));
});

document.getElementById("admin-logout").addEventListener("click", async (e) => {
  e.preventDefault();
  await api("/logout", { method: "POST" });
  window.location.href = "/admin/login.html";
});

document.getElementById("add-product-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const alertEl = document.getElementById("alert");
  try {
    await adminApi("/products", {
      method: "POST",
      body: JSON.stringify({
        name: document.getElementById("p-name").value,
        price: parseFloat(document.getElementById("p-price").value),
        category: document.getElementById("p-category").value,
        skin_types: document.getElementById("p-skin-types").value,
        stock: parseInt(document.getElementById("p-stock").value, 10),
        image_url: document.getElementById("p-image").value,
        description: document.getElementById("p-description").value,
      }),
    });
    showAlert(alertEl, "Product created", "success");
    e.target.reset();
    loadAdminProducts();
    showTab("products");
  } catch (err) {
    showAlert(alertEl, err.message);
  }
});

document.getElementById("edit-product-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const alertEl = document.getElementById("alert");
  const id = document.getElementById("e-id").value;
  try {
    await adminApi(`/products/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        name: document.getElementById("e-name").value,
        price: parseFloat(document.getElementById("e-price").value),
        category: document.getElementById("e-category").value,
        skin_types: document.getElementById("e-skin-types").value,
        stock: parseInt(document.getElementById("e-stock").value, 10),
        image_url: document.getElementById("e-image").value,
        description: document.getElementById("e-description").value,
      }),
    });
    showAlert(alertEl, "Product updated", "success");
    loadAdminProducts();
    showTab("products");
  } catch (err) {
    showAlert(alertEl, err.message);
  }
});

document.getElementById("edit-cancel").addEventListener("click", () => showTab("products"));

document.addEventListener("DOMContentLoaded", async () => {
  if (!document.getElementById("admin-products-list")) return;
  await requireAdmin();
  await loadAdminProducts();
  await loadAdminOrders();
});
