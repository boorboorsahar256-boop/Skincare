const SKIN_TYPE_KEY = "skin_type";
let selectedSkinType = localStorage.getItem(SKIN_TYPE_KEY) || "";

function getSelectedSkinType() {
  return selectedSkinType;
}

function setSelectedSkinType(value) {
  selectedSkinType = value || "";
  if (selectedSkinType) {
    localStorage.setItem(SKIN_TYPE_KEY, selectedSkinType);
  } else {
    localStorage.removeItem(SKIN_TYPE_KEY);
  }
}

function formatSkinTypes(skinTypes) {
  if (!skinTypes || skinTypes === "all") return "All skin types";
  return skinTypes
    .split(",")
    .map((s) => s.trim().charAt(0).toUpperCase() + s.trim().slice(1))
    .join(", ");
}

async function initSkinTypePicker(onChange) {
  const pillsEl = document.getElementById("skin-type-pills");
  const labelEl = document.getElementById("skin-type-label");
  if (!pillsEl) return;

  const user = await getCurrentUser();
  if (user && user.skin_type) {
    setSelectedSkinType(user.skin_type);
  }

  const { skin_types: types } = await api("/skin-types");

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = "pill";
  allBtn.textContent = "All types";
  allBtn.dataset.skin = "";
  pillsEl.appendChild(allBtn);

  types.forEach((type) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pill";
    btn.textContent = type.charAt(0).toUpperCase() + type.slice(1);
    btn.dataset.skin = type;
    pillsEl.appendChild(btn);
  });

  function updateUI() {
    pillsEl.querySelectorAll(".pill").forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.skin === selectedSkinType);
    });
    if (labelEl) {
      labelEl.textContent = selectedSkinType
        ? `Showing products for ${selectedSkinType} skin`
        : "Showing all products";
    }
  }

  async function selectSkinType(value) {
    setSelectedSkinType(value);
    updateUI();

    if (user && value) {
      try {
        await api("/profile/skin-type", {
          method: "PUT",
          body: JSON.stringify({ skin_type: value }),
        });
      } catch {
        /* keep local filter even if save fails */
      }
    }

    if (typeof onChange === "function") onChange();
  }

  pillsEl.addEventListener("click", (e) => {
    const pill = e.target.closest(".pill");
    if (!pill) return;
    const value = pill.dataset.skin;
    if (value === selectedSkinType && value !== "") return;
    selectSkinType(value);
  });

  updateUI();
}
