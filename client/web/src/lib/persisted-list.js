// Small, safe wrapper around localStorage for list-like data (cart, pinboard).
//
//  - Versioned key + envelope ({ v, savedAt, items }) so a future format
//    change can never crash on old data: unknown or broken data is ignored.
//  - Lists expire after TTL_DAYS without any change.
//  - A legacy key (the old, un-versioned one) is read once and then removed.
//  - Never throws: private mode / full storage just means "not saved".

const VERSION = 1;
export const TTL_DAYS = 30;
const TTL_MS = TTL_DAYS * 24 * 60 * 60 * 1000;

const hasStorage = () => {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
};

const cleanItems = (items) =>
  Array.isArray(items)
    ? items.filter((i) => i && typeof i === "object")
    : [];

function readEnvelope(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.v === VERSION && Array.isArray(parsed.items)) {
      return { savedAt: Number(parsed.savedAt) || 0, items: parsed.items };
    }
  } catch {
    /* fall through: treat as empty */
  }
  return null;
}

// Returns the saved items (expired / unreadable data gives []).
export function loadList(key, legacyKey) {
  if (!hasStorage()) return [];

  const env = readEnvelope(key);
  if (env) {
    if (Date.now() - env.savedAt > TTL_MS) {
      try {
        localStorage.removeItem(key);
      } catch {}
      return [];
    }
    return cleanItems(env.items);
  }

  // One-time migration from the old un-versioned key (a plain array).
  if (legacyKey) {
    try {
      const legacy = JSON.parse(localStorage.getItem(legacyKey) || "[]");
      return cleanItems(legacy);
    } catch {
      return [];
    }
  }
  return [];
}

// Saves only when the items really changed (this also stops two open tabs
// from endlessly re-saving each other's identical data).
export function saveList(key, items, legacyKey) {
  if (!hasStorage()) return;
  try {
    const next = cleanItems(items);
    const current = readEnvelope(key);

    if (next.length === 0) {
      localStorage.removeItem(key);
    } else if (!current || JSON.stringify(current.items) !== JSON.stringify(next)) {
      localStorage.setItem(
        key,
        JSON.stringify({ v: VERSION, savedAt: Date.now(), items: next }),
      );
    }
    if (legacyKey) localStorage.removeItem(legacyKey);
  } catch {
    /* storage full or blocked: the list stays for this visit only */
  }
}

// Calls back with the new items when ANOTHER tab changes this key.
export function subscribeList(key, onChange) {
  if (!hasStorage()) return () => {};
  const handler = (e) => {
    if (e.key === key || e.key === null) onChange(loadList(key));
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}
