/* ===========================================================
   Session handling. We store only what the UI needs to render
   (never the password) in localStorage, namespaced per role.
   =========================================================== */

const Auth = (() => {
  const KEY = "wgms_session";

  function setSession(session) {
    localStorage.setItem(KEY, JSON.stringify(session));
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(KEY));
    } catch (e) {
      return null;
    }
  }

  function clearSession() {
    localStorage.removeItem(KEY);
  }

  // Redirect to login if not authenticated, or wrong role.
  function requireRole(role) {
    const s = getSession();
    if (!s || s.role !== role) {
      window.location.href = "index.html";
      return null;
    }
    return s;
  }

  function logout() {
    clearSession();
    window.location.href = "index.html";
  }

  return { setSession, getSession, clearSession, requireRole, logout };
})();
