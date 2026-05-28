const SKIN_TYPE_LABELS = {
  oily: "Oily",
  dry: "Dry",
  combination: "Combination",
  sensitive: "Sensitive",
  normal: "Normal",
};

let selectedSkinType = localStorage.getItem("skin_type") || "";

function getSelectedSkinType() {
  return selectedSkinType;
}

function setSelectedSkinType(type) {
  selectedSkinType = type;
  if (type) {
    localStorage.setItem("skin_type", type);
  } else {
    localStorage.removeItem("skin_type");
  }
  updateSkinTypeUI();
  if (typeof loadProducts === "function") {
    loadProducts();
  }
}

function updateSkinTypeUI() {
  const label = document.getElementById("skin-type-selected");
  const heading = document.getElementById("products-heading");

  document.querySelectorAll(".skin-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.dataset.skin === selectedSkinType);
  });

  if (label) {
    if (selectedSkinType) {
      label.textContent = `Showing products for ${SKIN_TYPE_LABELS[selectedSkinType] || selectedSkinType} skin`;
    } else {
      label.textContent = "Select a skin type to see personalized recommendations";
    }
  }

  if (heading && selectedSkinType) {
    heading.textContent = `Products for ${SKIN_TYPE_LABELS[selectedSkinType]} skin`;
  } else if (heading) {
    heading.textContent = "Explore all skincare";
  }
}

async function initSkinTypeSelector() {
  const container = document.getElementById("skin-type-pills");
  if (!container) return;

  const urlSkin = new URLSearchParams(window.location.search).get("skin_type");
  if (urlSkin) {
    selectedSkinType = urlSkin;
    localStorage.setItem("skin_type", urlSkin);
  }

  try {
    const user = await getCurrentUser();
    if (user?.skin_type && !selectedSkinType) {
      selectedSkinType = user.skin_type;
      localStorage.setItem("skin_type", user.skin_type);
    }
  } catch {
    /* not logged in */
  }

  container.innerHTML = `
    <button type="button" class="skin-pill" data-skin="">All products</button>
  `;

  Object.entries(SKIN_TYPE_LABELS).forEach(([key, label]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "skin-pill";
    btn.dataset.skin = key;
    btn.textContent = label;
    btn.addEventListener("click", () => onSkinTypePick(key));
    container.appendChild(btn);
  });

  container.querySelector('[data-skin=""]').addEventListener("click", () => onSkinTypePick(""));

  updateSkinTypeUI();
}

async function onSkinTypePick(type) {
  setSelectedSkinType(type);

  try {
    const user = await getCurrentUser();
    if (user) {
      if (type) {
        await api("/profile/skin-type", {
          method: "PUT",
          body: JSON.stringify({ skin_type: type }),
        });
      }
    }
  } catch {
    /* guest or error — localStorage still works */
  }
}

document.addEventListener("DOMContentLoaded", initSkinTypeSelector);
