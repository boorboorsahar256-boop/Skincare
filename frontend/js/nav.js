async function initNav() {
  const user = await getCurrentUser();
  const authLinks = document.getElementById("auth-links");
  const userMenu = document.getElementById("user-menu");
  const userName = document.getElementById("user-name");

  if (!authLinks || !userMenu) return;

  if (user) {
    authLinks.classList.add("hidden");
    userMenu.classList.remove("hidden");
    if (userName) userName.textContent = user.full_name;
  } else {
    authLinks.classList.remove("hidden");
    userMenu.classList.add("hidden");
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      try {
        await api("/logout", { method: "POST" });
        window.location.href = window.location.pathname.includes("/admin") ? "/admin/login.html" : "/";
      } catch (err) {
        alert(err.message);
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", initNav);
