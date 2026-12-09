"use client";

import { Pin } from "lucide-react";
import { usePinboard } from "@/hooks/use-pinboard";

// Pin / unpin one product or project photo.
//   item: { key, type: "product" | "project", title, subtitle?, image, href }
// variant "icon"  -> round icon button (cards, photo grids)
// variant "label" -> pill with text (product page)
export default function PinButton({ item, variant = "icon", className = "" }) {
  const { isPinned, togglePin } = usePinboard();
  const pinned = isPinned(item.key);
  const label = pinned ? "Remove from Pinboard" : "Add to Pinboard";

  // The button usually sits inside a card <Link> or a lightbox <a>:
  // stop the click from also opening it.
  const onClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    togglePin(item);
  };

  if (variant === "label") {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={pinned}
        className={`inline-flex h-12 items-center justify-center gap-2 rounded-full border px-6 text-sm font-medium transition-colors ${
          pinned
            ? "border-[#E87717] bg-[#E87717]/10 text-[#C9620E]"
            : "border-neutral-300 bg-white text-neutral-900 hover:border-neutral-900"
        } ${className}`}
      >
        <Pin
          aria-hidden="true"
          className={`h-4 w-4 transition-transform duration-300 ${
            pinned ? "-rotate-45 fill-current" : ""
          }`}
          strokeWidth={1.75}
        />
        {pinned ? "Pinned" : "Add to Pinboard"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={pinned}
      title={label}
      className={`flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-neutral-800 shadow-sm backdrop-blur transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-black/40 ${
        pinned ? "text-[#E87717]" : ""
      } ${className}`}
    >
      <Pin
        aria-hidden="true"
        className={`h-4 w-4 transition-transform duration-300 ${
          pinned ? "-rotate-45 fill-current" : ""
        }`}
        strokeWidth={1.75}
      />
    </button>
  );
}
