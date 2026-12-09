import { createSlice } from "@reduxjs/toolkit";

// Pinboard is client-side only: Redux holds the live state and
// hooks/use-pinboard.js syncs it with localStorage.
// item: { key, type: "product" | "project", title, subtitle, image, href, note }
const initialState = {
  items: [],
  isOpen: false,
  hydrated: false, // true once localStorage has been loaded
};

export const pinboardSlice = createSlice({
  name: "pinboard",
  initialState,
  reducers: {
    setPins: (state, action) => {
      state.items = Array.isArray(action.payload) ? action.payload : [];
      state.hydrated = true;
    },

    // Pin if not pinned yet, unpin if it already is.
    togglePin: (state, action) => {
      const item = action.payload;
      const exists = state.items.some((i) => i.key === item.key);
      state.items = exists
        ? state.items.filter((i) => i.key !== item.key)
        : [...state.items, { ...item, note: "" }];
    },

    // Update details of one pin (name / photo refreshed from the server)
    patchPin: (state, action) => {
      const { key, changes } = action.payload;
      const item = state.items.find((i) => i.key === key);
      if (item) Object.assign(item, changes);
    },

    removePin: (state, action) => {
      state.items = state.items.filter((i) => i.key !== action.payload);
    },

    setPinNote: (state, action) => {
      const { key, note } = action.payload;
      const item = state.items.find((i) => i.key === key);
      if (item) item.note = note;
    },

    clearPins: (state) => {
      state.items = [];
    },

    openPinboard: (state) => {
      state.isOpen = true;
    },

    closePinboard: (state) => {
      state.isOpen = false;
    },
  },
});

export const {
  setPins,
  togglePin,
  patchPin,
  removePin,
  setPinNote,
  clearPins,
  openPinboard,
  closePinboard,
} = pinboardSlice.actions;

export default pinboardSlice.reducer;
