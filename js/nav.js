/* ===========================================================
   Renders the shared top bar + mobile bottom nav for client
   pages, and wires up the dark-mode toggle. Call Nav.render()
   with the current page id ('dashboard' | 'add-guest' | 'report').
   =========================================================== */

const Nav = (() => {
  const links = [
    { id: "dashboard", href: "dashboard.html", label: "Dashboard", icon: "🏠" },
    { id: "add-guest", href: "add-guest.html", label: "Add Guest", icon: "➕" },
    { id: "report", href: "report.html", label: "Report", icon: "📊" },
  ];

  function applyStoredTheme() {
    const theme = localStorage.getItem("wgms_theme") || "light";
    if (theme === "dark") document.documentElement.setAttribute("data-theme", "dark");
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      document.documentElement.removeAttribute("data-theme");
      localStorage.setItem("wgms_theme", "light");
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
      localStorage.setItem("wgms_theme", "dark");
    }
  }

  function render(activeId) {
    const session = Auth.getSession();
    const eventName = session ? session.eventName : "";

    const topbar = document.createElement("div");
    topbar.className = "topbar";
    topbar.innerHTML = `
      <div class="brand">💍 ${escapeHtml(eventName || "Wedding")}<small>Guest &amp; Gift Manager</small></div>
      <div class="nav-links">
        ${links
          .map(
            (l) =>
              `<a href="${l.href}" class="${l.id === activeId ? "active" : ""}">${l.label}</a>`
          )
          .join("")}
      </div>
      <div class="flex gap">
        <button class="icon-btn" id="themeToggle" title="Toggle dark mode">🌙</button>
        <button class="icon-btn" id="logoutBtn" title="Log out">↩ Logout</button>
      </div>
    `;
    document.body.prepend(topbar);

    const bottomNav = document.createElement("div");
    bottomNav.className = "bottom-nav";
    bottomNav.innerHTML = links
      .map(
        (l) =>
          `<a href="${l.href}" class="${l.id === activeId ? "active" : ""}">
             <span>${l.icon}</span>${l.label}
           </a>`
      )
      .join("");
    document.body.appendChild(bottomNav);

    document.getElementById("logoutBtn").addEventListener("click", Auth.logout);
    document.getElementById("themeToggle").addEventListener("click", toggleTheme);
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  applyStoredTheme();
  return { render, toggleTheme };
})();
