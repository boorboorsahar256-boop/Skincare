let activeCategory = new URLSearchParams(window.location.search).get("category") || "";
let searchTimeout = null;

function formatSkinTypes(skinTypes) {
  if (!skinTypes) return "All skin";
  return skinTypes
    .split(",")
    .map((s) => s.trim().charAt(0).toUpperCase() + s.trim().slice(1))
    .join(", ");
}

async function loadCategories() {
  const data = await api("/products/categories");
  const select = document.getElementById("category-select");
  const pills = document.getElementById("category-pills");

  data.categories.forEach((cat) => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
    select.appendChild(opt);

    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "pill";
    pill.textContent = opt.textContent;
    pill.dataset.category = cat;
    pill.addEventListener("click", () => {
      activeCategory = cat;
      select.value = cat;
      document.querySelectorAll(".pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      loadProducts();
    });
    pills.appendChild(pill);
  });

  select.addEventListener("change", () => {
    activeCategory = select.value;
    document.querySelectorAll(".pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.category === activeCategory);
    });
    loadProducts();
  });

  if (activeCategory) {
    select.value = activeCategory;
    document.querySelectorAll(".pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.category === activeCategory);
    });
  }
}

async function loadProducts() {
  const grid = document.getElementById("product-grid");
  const loading = document.getElementById("loading");
  const search = document.getElementById("search-input").value.trim();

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
      grid.innerHTML = '<p class="empty-state">No products found.</p>';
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
          <a href="/product.html?id=${product.id}" class="btn btn-link">Shop now</a>
        </div>
      `;
      grid.appendChild(card);
    });
  } catch (err) {
    loading.classList.add("hidden");
    showAlert(document.getElementById("alert"), err.message);
  }
}

const searchInput = document.getElementById("search-input");
if (searchInput) {
  searchInput.addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(loadProducts, 300);
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  try {
    await loadCategories();
    await loadProducts();
  } catch (err) {
    const loading = document.getElementById("loading");
    if (loading) loading.textContent = "Failed to load products.";
    showAlert(document.getElementById("alert"), err.message);
  }
});
