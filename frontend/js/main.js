let activeCategory = "";

async function loadCategories() {
  const data = await api("/products/categories");
  const select = document.getElementById("category-select");
  if (!select) return;

  data.categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
    select.appendChild(opt);
  });

  select.addEventListener("change", () => {
    activeCategory = select.value;
    loadProducts();
  });
}

async function loadProducts() {
  const grid = document.getElementById("product-grid");
  const loading = document.getElementById("loading");
  const searchInput = document.getElementById("search-input");
  const search = searchInput ? searchInput.value.trim() : "";

  loading.classList.remove("hidden");
  grid.innerHTML = "";

  try {
    const params = new URLSearchParams();
    if (activeCategory) params.set("category", activeCategory);
    if (search) params.set("search", search);

    const skinType = typeof getSelectedSkinType === "function" ? getSelectedSkinType() : "";
    if (skinType) params.set("skin_type", skinType);

    const query = params.toString();
    const data = await api(`/products${query ? `?${query}` : ""}`);

    loading.classList.add("hidden");

    if (!data.products.length) {
      grid.innerHTML = '<p class="empty-state">No products match your skin type. Try another type or clear the filter.</p>';
      return;
    }

    data.products.forEach((product) => {
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <div class="product-card-image">
          <img src="${product.image_url || ""}" alt="${product.name}" loading="lazy"
               onerror="this.src='https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400'">
        </div>
        <div class="product-card-body">
          <p class="category">${product.category} · ${formatSkinTypes(product.skin_types)}</p>
          <h3>${product.name}</h3>
          <p class="price">${formatPrice(product.price)}</p>
          <a href="/product.html?id=${product.id}" class="btn btn-link">View</a>
          <button type="button" class="btn btn-primary btn-add" data-id="${product.id}">Add to cart</button>
        </div>
      `;
      grid.appendChild(card);
    });

    grid.querySelectorAll(".btn-add").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await api("/cart", {
            method: "POST",
            body: JSON.stringify({ product_id: parseInt(btn.dataset.id, 10), quantity: 1 }),
          });
          showAlert(document.getElementById("alert"), "Added to cart", "success");
        } catch (err) {
          showAlert(document.getElementById("alert"), err.message);
        }
      });
    });
  } catch (err) {
    loading.classList.add("hidden");
    showAlert(document.getElementById("alert"), err.message);
  }
}

let searchTimeout = null;

document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(loadProducts, 300);
    });
  }

  try {
    await initSkinTypePicker(loadProducts);
    await loadCategories();
    await loadProducts();
  } catch (err) {
    const loading = document.getElementById("loading");
    if (loading) loading.textContent = "Failed to load products.";
    showAlert(document.getElementById("alert"), err.message);
  }
});
