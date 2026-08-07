/* ===========================================================
   Renders the shared top bar + mobile bottom nav for client
   pages, and wires up the dark-mode toggle. Call Nav.render()
   with the current page id ('dashboard' | 'add-guest' | 'report').
   =========================================================== */

const Nav = (() => {
  const links = [
    { id: "dashboard", href: "dashboard.html", label: "Dashboard", icon: "home" },
    { id: "add-guest", href: "add-guest.html", label: "Add Guest", icon: "plus" },
    { id: "report", href: "report.html", label: "Report", icon: "chart" },
  ];

  function currentTheme() {
    return localStorage.getItem("wgms_theme") || "light";
  }

  function applyStoredTheme() {
    if (currentTheme() === "dark") document.documentElement.setAttribute("data-theme", "dark");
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
    const btn = document.getElementById("themeToggle");
    if (btn) btn.innerHTML = Icons[currentTheme() === "dark" ? "sun" : "moon"]();
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  function render(activeId) {
    const session = Auth.getSession();
    const eventName = session ? session.eventName : "";

    const topbar = document.createElement("div");
    topbar.className = "topbar";
    topbar.innerHTML = `
      <a href="dashboard.html" class="brand-mark">
        <span class="brand-icon">${Icons.rings(20)}</span>
        <span class="brand-text">
          <span>${escapeHtml(eventName || "Wedding")}</span>
          <small>Guest &amp; Gift Manager</small>
        </span>
      </a>
      <div class="nav-links">
        ${links
          .map(
            (l) =>
              `<a href="${l.href}" class="${l.id === activeId ? "active" : ""}">${Icons[l.icon](17)}${l.label}</a>`
          )
          .join("")}
      </div>
      <div class="flex gap">
        <button class="icon-btn" id="themeToggle" title="Toggle dark mode" aria-label="Toggle dark mode">${Icons[currentTheme() === "dark" ? "sun" : "moon"]()}</button>
        <button class="icon-btn" id="logoutBtn" title="Log out" aria-label="Log out">${Icons.logout()}</button>
      </div>
    `;
    document.body.prepend(topbar);

    const bottomNav = document.createElement("div");
    bottomNav.className = "bottom-nav";
    bottomNav.innerHTML = links
      .map(
        (l) =>
          `<a href="${l.href}" class="${l.id === activeId ? "active" : ""}">
             ${Icons[l.icon](20)}<span>${l.label}</span>
           </a>`
      )
      .join("");
    document.body.appendChild(bottomNav);

    document.getElementById("logoutBtn").addEventListener("click", Auth.logout);
    document.getElementById("themeToggle").addEventListener("click", toggleTheme);
  }

  applyStoredTheme();
  return { render, toggleTheme };
})();
