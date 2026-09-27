import { createSlice } from '@reduxjs/toolkit';

const STORAGE_KEY = 'prashikshan_bookmarks';

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persist(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // storage unavailable — bookmarks just won't survive a refresh, non-fatal
  }
}

const initialState = {
  items: loadFromStorage(), // [{ id, type, title, subtitle, path, savedAt }]
};

const bookmarksSlice = createSlice({
  name: 'bookmarks',
  initialState,
  reducers: {
    toggleBookmark(state, action) {
      const { id, type, title, subtitle, path } = action.payload;
      const existingIndex = state.items.findIndex((b) => b.id === id && b.type === type);
      if (existingIndex >= 0) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.unshift({ id, type, title, subtitle, path, savedAt: new Date().toISOString() });
      }
      persist(state.items);
    },
    clearBookmarks(state) {
      state.items = [];
      persist(state.items);
    },
  },
});

export const { toggleBookmark, clearBookmarks } = bookmarksSlice.actions;
export default bookmarksSlice.reducer;

// Selector helper for "is this item bookmarked"
export const selectIsBookmarked = (state, id, type) =>
  state.bookmarks.items.some((b) => b.id === id && b.type === type);