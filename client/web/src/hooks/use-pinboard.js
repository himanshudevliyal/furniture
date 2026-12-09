"use client";

import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import {
  setPins,
  togglePin as togglePinAction,
  patchPin as patchPinAction,
  removePin as removePinAction,
  setPinNote as setPinNoteAction,
  clearPins as clearPinsAction,
  openPinboard as openPinboardAction,
  closePinboard as closePinboardAction,
} from "@/lib/features/pinboardSlice";
import { usePersistedSync } from "@/hooks/use-persisted-sync";

const selectItems = (state) => state.pinboard.items;
const selectHydrated = (state) => state.pinboard.hydrated;

// Mount ONCE (in <PinboardSidebar />): keeps the pinboard in step with
// localStorage and with other open tabs. See hooks/use-persisted-sync.js.
export function usePinboardSync() {
  usePersistedSync({
    storageKey: "natraj:pins:v1",
    legacyKey: "pinboard",
    selectItems,
    selectHydrated,
    setItems: setPins,
  });
}

// Read/write access to the pinboard for any component.
export function usePinboard() {
  const dispatch = useDispatch();
  const items = useSelector(selectItems);
  const isOpen = useSelector((state) => state.pinboard.isOpen);

  const isPinned = (key) => items.some((i) => i.key === key);

  const togglePin = (item) => {
    const wasPinned = isPinned(item.key);
    dispatch(togglePinAction(item));
    toast.success(wasPinned ? "Removed from Pinboard" : "Added to Pinboard", {
      duration: 1800,
    });
  };

  return {
    pins: items,
    pinCount: items.length,
    isOpen,
    isPinned,
    togglePin,
    removePin: (key) => dispatch(removePinAction(key)),
    patchPin: (key, changes) => dispatch(patchPinAction({ key, changes })),
    setNote: (key, note) => dispatch(setPinNoteAction({ key, note })),
    clearPins: () => dispatch(clearPinsAction()),
    openPinboard: () => dispatch(openPinboardAction()),
    closePinboard: () => dispatch(closePinboardAction()),
  };
}
