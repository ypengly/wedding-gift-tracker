/* ===========================================================
   API layer — every call to the Google Apps Script backend
   goes through here. Reads use GET (simple request, no
   CORS preflight). Writes use POST with text/plain content
   type, which also avoids a CORS preflight against Apps
   Script (Apps Script does not handle OPTIONS requests).

   PERFORMANCE: Apps Script has real cold-start latency
   (roughly 1-3s per call, opening the spreadsheet each time).
   To keep the app feeling fast we cache getGuests() briefly
   in sessionStorage (mirrors the backend's own 45s cache), so
   moving between Dashboard / Add Guest / Report doesn't
   trigger a fresh round trip every single time. Any write
   (add/edit/delete) clears the cache immediately so you never
   see stale data after making a change.
   =========================================================== */

const Api = (() => {
  const BASE = () => window.APP_CONFIG.API_URL;
  const KEY = () => window.APP_CONFIG.API_KEY;
  const GUEST_CACHE_MS = 20000; // 20s — short enough to stay "real-time"

  function guestCacheKey(sheetId) {
    return "wgms_guests_" + sheetId;
  }

  function readGuestCache(sheetId) {
    try {
      const raw = sessionStorage.getItem(guestCacheKey(sheetId));
      if (!raw) return null;
      const { data, ts } = JSON.parse(raw);
      if (Date.now() - ts > GUEST_CACHE_MS) return null;
      return data;
    } catch (e) {
      return null;
    }
  }

  function writeGuestCache(sheetId, data) {
    try {
      sessionStorage.setItem(guestCacheKey(sheetId), JSON.stringify({ data, ts: Date.now() }));
    } catch (e) {
      // sessionStorage full or unavailable — safe to skip caching.
    }
  }

  function clearGuestCache(sheetId) {
    try {
      sessionStorage.removeItem(guestCacheKey(sheetId));
    } catch (e) {}
  }

  async function get(params) {
    const url = new URL(BASE());
    Object.entries({ ...params, apiKey: KEY() }).forEach(([k, v]) =>
      url.searchParams.set(k, v)
    );
    const res = await fetch(url.toString(), { method: "GET" });
    return handle(res);
  }

  async function post(body) {
    const res = await fetch(BASE(), {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...body, apiKey: KEY() }),
    });
    return handle(res);
  }

  async function handle(res) {
    let data;
    try {
      data = await res.json();
    } catch (e) {
      throw new Error("Server returned an unexpected response. Check your API_URL in config.js.");
    }
    if (!data.ok) {
      throw new Error(data.error || "Something went wrong. Please try again.");
    }
    return data.data;
  }

  return {
    adminLogin: (username, password) =>
      post({ action: "adminLogin", username, password }),

    clientLogin: (username, password) =>
      post({ action: "clientLogin", username, password }),

    createUser: (payload) => post({ action: "createUser", ...payload }),

    editUser: (payload) => post({ action: "editUser", ...payload }),

    setUserStatus: (username, status) =>
      post({ action: "setUserStatus", username, status }),

    getUsers: () => post({ action: "getUsers" }),

    getGuests: async (sheetId, opts) => {
      const skipCache = opts && opts.skipCache;
      if (!skipCache) {
        const cached = readGuestCache(sheetId);
        if (cached) return cached;
      }
      const data = await get({ action: "getGuests", sheetId });
      
      // Ensure all guests have a currency field
      const normalizedData = data.map(guest => ({
        ...guest,
        currency: guest.currency || "USD"
      }));
      
      writeGuestCache(sheetId, normalizedData);
      return normalizedData;
    },

    addGuest: async (sheetId, guest) => {
      // Ensure currency is explicitly set
      const guestData = {
        name: guest.name,
        gender: guest.gender,
        amount: guest.amount,
        currency: guest.currency || "USD", // Explicitly set currency
        date: guest.date || new Date().toLocaleDateString()
      };
      
      console.log('API addGuest - Sending data:', guestData); // Debug log
      
      const result = await post({ 
        action: "addGuest", 
        sheetId, 
        ...guestData 
      });
      clearGuestCache(sheetId);
      return result;
    },

    editGuest: async (sheetId, id, guest) => {
      // Ensure currency is explicitly set
      const guestData = {
        name: guest.name,
        gender: guest.gender,
        amount: guest.amount,
        currency: guest.currency || "USD", // Explicitly set currency
        date: guest.date || new Date().toLocaleDateString()
      };
      
      console.log('API editGuest - Sending data:', guestData); // Debug log
      
      const result = await post({ 
        action: "editGuest", 
        sheetId, 
        id,
        ...guestData 
      });
      clearGuestCache(sheetId);
      return result;
    },

    deleteGuest: async (sheetId, id) => {
      const result = await post({ action: "deleteGuest", sheetId, id });
      clearGuestCache(sheetId);
      return result;
    },
  };
})();