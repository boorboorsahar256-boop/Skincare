const params = new URLSearchParams(window.location.search);
const productId = params.get("id");

async function loadProduct() {
  const loading = document.getElementById("loading");
  const detail = document.getElementById("product-detail");
  const alertEl = document.getElementById("alert");

  if (!productId) {
    loading.textContent = "Product not found.";
    return;
  }

  try {
    const data = await api(`/products/${productId}`);
    const p = data.product;

    loading.classList.add("hidden");
    detail.classList.remove("hidden");
    document.title = `${p.name} — Glow & Grace`;

    detail.innerHTML = `
      <img src="${p.image_url || ""}" alt="${p.name}"
           onerror="this.src='https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600'">
      <div>
        <p class="category">${p.category} · For: ${(p.skin_types || "all").split(",").join(", ")}</p>
        <h1>${p.name}</h1>
        <p class="price">${formatPrice(p.price)}</p>
        <p class="description">${p.description || ""}</p>
        <p class="description">In stock: ${p.stock}</p>
        <div class="quantity-row">
          <label for="qty">Quantity</label>
          <input type="number" id="qty" min="1" max="${p.stock}" value="1">
        </div>
        <div class="product-actions">
          <button id="add-btn" class="btn btn-primary">Add to bag</button>
          <a href="/cart.html" class="btn btn-outline">View bag</a>
        </div>
      </div>
    `;

    document.getElementById("add-btn").addEventListener("click", async () => {
      const quantity = parseInt(document.getElementById("qty").value, 10);
      try {
        await api("/cart", {
          method: "POST",
          body: JSON.stringify({ product_id: p.id, quantity }),
        });
        showAlert(alertEl, "Added to cart!", "success");
      } catch (err) {
        showAlert(alertEl, err.message);
      }
    });
  } catch (err) {
    loading.textContent = "Product not found.";
    showAlert(alertEl, err.message);
  }
}

document.addEventListener("DOMContentLoaded", loadProduct);
