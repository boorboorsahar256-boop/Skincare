const ADMIN_API = "/api/admin";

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
  document.getElementById(`tab-${name}`).classList.remove("hidden");
}

async function loadStats() {
  const [products, orders, users] = await Promise.all([
    adminApi("/products"),
    adminApi("/orders"),
    adminApi("/users"),
  ]);

  document.getElementById("admin-stats").innerHTML = `
    <div class="stat-card"><span class="stat-num">${products.products.length}</span><span class="stat-label">Products</span></div>
    <div class="stat-card"><span class="stat-num">${orders.orders.length}</span><span class="stat-label">Orders</span></div>
    <div class="stat-card"><span class="stat-num">${users.users.length}</span><span class="stat-label">Customers</span></div>
  `;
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
        <tr>
          <th>ID</th><th>Name</th><th>Category</th><th>Skin types</th><th>Price</th><th>Stock</th><th></th>
        </tr>
      </thead>
      <tbody>
        ${data.products.map((p) => `
          <tr>
            <td>${p.id}</td>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>${p.skin_types}</td>
            <td>${formatPrice(p.price)}</td>
            <td>${p.stock}</td>
            <td><button class="btn btn-danger btn-delete" data-id="${p.id}">Delete</button></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;

  el.querySelectorAll(".btn-delete").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this product?")) return;
      try {
        await adminApi(`/products/${btn.dataset.id}`, { method: "DELETE" });
        loadAdminProducts();
        loadStats();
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
          <strong>Order #${o.id}</strong> — ${o.user_name || "User"} (${o.user_email || ""})
        </div>
        <span class="order-status">${o.status}</span>
      </div>
      <ul class="order-items">
        ${o.items.map((i) => `<li>${i.product_name} × ${i.quantity} — ${formatPrice(i.price)}</li>`).join("")}
      </ul>
      <p style="margin-top:0.5rem;font-weight:600">Total: ${formatPrice(o.total)}</p>
    </article>
  `).join("");
}

async function loadAdminUsers() {
  const data = await adminApi("/users");
  const el = document.getElementById("admin-users-list");

  el.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr><th>Name</th><th>Email</th><th>Skin type</th><th>Joined</th></tr>
      </thead>
      <tbody>
        ${data.users.map((u) => `
          <tr>
            <td>${u.full_name}</td>
            <td>${u.email}</td>
            <td>${u.skin_type || "—"}</td>
            <td>${u.created_at ? new Date(u.created_at).toLocaleDateString() : "—"}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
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
    showAlert(alertEl, "Product created!", "success");
    e.target.reset();
    document.getElementById("p-skin-types").value = "all";
    loadAdminProducts();
    loadStats();
    showTab("products");
  } catch (err) {
    showAlert(alertEl, err.message);
  }
});

document.addEventListener("DOMContentLoaded", async () => {
  if (!document.getElementById("admin-stats")) return;
  await requireAdmin();
  await loadStats();
  await loadAdminProducts();
  await loadAdminOrders();
  await loadAdminUsers();
});
