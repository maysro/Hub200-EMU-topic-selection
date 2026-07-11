// Shared-storage layer. Mirrors the shape used by the Claude artifact's
// window.storage API, so the app code barely had to change.
window.APP_STORAGE = (function () {
  const cfg = window.APP_CONFIG || {};
  const isShared = !!(cfg.JSONBIN_BIN_ID && cfg.JSONBIN_API_KEY);
  const BASE = cfg.JSONBIN_BIN_ID ? `https://api.jsonbin.io/v3/b/${cfg.JSONBIN_BIN_ID}` : null;
  const LOCAL_KEY = "meetup-planner-local-state";

  function readLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      return raw ? JSON.parse(raw) : { topics: [], concepts: [], calendars: [] };
    } catch {
      return { topics: [], concepts: [], calendars: [] };
    }
  }
  function writeLocal(state) {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  }

  async function fetchRemote() {
    const res = await fetch(`${BASE}/latest`, {
      headers: { "X-Master-Key": cfg.JSONBIN_API_KEY },
    });
    if (!res.ok) throw new Error("jsonbin fetch failed: " + res.status);
    const data = await res.json();
    return data.record || { topics: [], concepts: [], calendars: [] };
  }
  async function pushRemote(state) {
    const res = await fetch(BASE, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": cfg.JSONBIN_API_KEY,
      },
      body: JSON.stringify(state),
    });
    if (!res.ok) throw new Error("jsonbin save failed: " + res.status);
  }

  return {
    isShared,
    // Loads the full { topics, concepts, calendars } state object.
    async loadAll() {
      if (isShared) {
        try {
          return await fetchRemote();
        } catch (e) {
          console.error(e);
          return readLocal();
        }
      }
      return readLocal();
    },
    // Saves the full state object.
    async saveAll(state) {
      writeLocal(state); // always keep a local copy too
      if (isShared) {
        try {
          await pushRemote(state);
        } catch (e) {
          console.error(e);
        }
      }
    },
  };
})();
