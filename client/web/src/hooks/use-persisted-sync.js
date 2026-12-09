"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { loadList, saveList, subscribeList } from "@/lib/persisted-list";

// Keeps one Redux list in step with localStorage. Mount it ONCE per list
// (the cart panel / pinboard panel in the layout), never in every component
// that merely reads the list: many copies re-reading storage on mount
// is what could wipe a list.
//
//   localStorage -> Redux : on load, and when another tab changes it
//   Redux -> localStorage : after every change (once loaded)
export function usePersistedSync({
  storageKey,
  legacyKey,
  selectItems,
  selectHydrated,
  setItems, // action creator: (items) => action, also marks the list loaded
}) {
  const dispatch = useDispatch();
  const items = useSelector(selectItems);
  const hydrated = useSelector(selectHydrated);

  useEffect(() => {
    dispatch(setItems(loadList(storageKey, legacyKey)));
    return subscribeList(storageKey, (next) => dispatch(setItems(next)));
  }, [dispatch, setItems, storageKey, legacyKey]);

  useEffect(() => {
    if (hydrated) saveList(storageKey, items, legacyKey);
  }, [items, hydrated, storageKey, legacyKey]);
}
