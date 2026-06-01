async function loadCart() {
  const loading = document.getElementById("loading");
  const content = document.getElementById("cart-content");
  const alertEl = document.getElementById("alert");

  try {
    const data = await api("/cart");
    loading.classList.add("hidden");
    content.classList.remove("hidden");

    if (!data.items.length) {
      content.innerHTML = `
        <div class="empty-state">
          <h2>Your cart is empty</h2>
          <p>Browse our skincare collection and add your favorites.</p>
          <a href="/shop.html" class="btn btn-primary" style="margin-top:1rem">Shop now</a>
        </div>
      `;
      return;
    }

    const user = await getCurrentUser();

    content.innerHTML = `
      <table class="cart-table">
        <thead>
          <tr>
            <th>Product</th>
            <th>Price</th>
            <th>Qty</th>
            <th>Subtotal</th>
            <th></th>
          </tr>
        </thead>
        <tbody id="cart-body"></tbody>
      </table>
      <div class="cart-summary">
        <div class="total-row">
          <span>Total</span>
          <span id="cart-total">${formatPrice(data.total)}</span>
        </div>
        ${user
          ? '<button id="checkout-btn" class="btn btn-primary btn-block">Checkout</button>'
          : '<p class="cart-login-hint">Please <a href="/login.html">sign in</a> to checkout.</p><a href="/login.html" class="btn btn-primary btn-block">Sign in</a>'
        }
      </div>
    `;

    const tbody = document.getElementById("cart-body");
    data.items.forEach((item) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>
          <div class="cart-item-info">
            <img src="${item.image_url || ""}" alt="${item.name}"
                 onerror="this.src='https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=100'">
            <span>${item.name}</span>
          </div>
        </td>
        <td>${formatPrice(item.price)}</td>
        <td>
          <input type="number" min="1" value="${item.quantity}" data-id="${item.product_id}" class="qty-input" style="width:70px">
        </td>
        <td>${formatPrice(item.subtotal)}</td>
        <td><button class="btn btn-danger remove-btn" data-id="${item.product_id}">Remove</button></td>
      `;
      tbody.appendChild(row);
    });

    tbody.querySelectorAll(".qty-input").forEach((input) => {
      input.addEventListener("change", async () => {
        const id = input.dataset.id;
        const quantity = parseInt(input.value, 10);
        try {
          await api(`/cart/${id}`, {
            method: "PUT",
            body: JSON.stringify({ quantity }),
          });
          loadCart();
        } catch (err) {
          showAlert(alertEl, err.message);
        }
      });
    });

    tbody.querySelectorAll(".remove-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await api(`/cart/${btn.dataset.id}`, { method: "DELETE" });
          loadCart();
        } catch (err) {
          showAlert(alertEl, err.message);
        }
      });
    });

    const checkoutBtn = document.getElementById("checkout-btn");
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", async () => {
        try {
          await api("/checkout", { method: "POST" });
          showAlert(alertEl, "Order placed successfully!", "success");
          setTimeout(() => (window.location.href = "/orders.html"), 1500);
        } catch (err) {
          showAlert(alertEl, err.message);
        }
      });
    }
  } catch (err) {
    loading.textContent = "Failed to load cart.";
    showAlert(alertEl, err.message);
  }
}

document.addEventListener("DOMContentLoaded", loadCart);
