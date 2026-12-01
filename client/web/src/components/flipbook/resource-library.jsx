"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { BookOpen, ChevronDown, Download } from "lucide-react";

import { absoluteFileUrl } from "@/lib/site";

// The flipbook engine (StPageFlip + PDF.js) is only fetched once a visitor
// opens a resource, so the Resources page itself stays light.
const FlipbookViewer = dynamic(() => import("./flipbook-viewer"), {
  ssr: false,
  loading: () => (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center text-sm text-white backdrop-blur-2xl"
      style={{ backgroundColor: "rgba(16, 16, 15, 0.72)" }}
    >
      Loading viewer...
    </div>
  ),
});

export default function ResourceLibrary({ groups }) {
  const [active, setActive] = useState(null);

  // The phone's back button should close the flipbook, not leave the page:
  // opening adds a history entry, going back (or the on-screen Back) removes it.
  useEffect(() => {
    const onPop = () => setActive(null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const openBook = (item) => {
    window.history.pushState({ flipbook: true }, "", window.location.href);
    setActive(item);
  };
  const closeBook = () => {
    if (window.history.state?.flipbook) window.history.back();
    else setActive(null);
  };

  return (
    <>
      {groups.map((group, index) => (
        <details
          key={group.heading}
          open={index === 0}
          className="group/acc mt-10 first-of-type:mt-14"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 border-b border-neutral-200 pb-3 [&::-webkit-details-marker]:hidden">
            <h2 className="text-2xl font-medium text-neutral-900">
              {group.heading}
              <span className="ml-2 text-base font-normal text-neutral-400">
                ({group.items.length})
              </span>
            </h2>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition-colors group-hover/acc:border-[#E87717] group-hover/acc:text-[#E87717]">
              <ChevronDown
                className="h-4 w-4 transition-transform duration-300 group-open/acc:rotate-180"
                aria-hidden
              />
            </span>
          </summary>

          <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {group.items.map((item) => (
              <li
                key={item.file}
                className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#E87717]/40 hover:shadow-[0_16px_32px_-14px_rgba(0,0,0,0.28)]"
              >
                <button
                  type="button"
                  onClick={() => openBook(item)}
                  aria-label={`View ${item.title} flipbook`}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-[#f4f4f4] text-left"
                >
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-[#E87717] shadow-sm">
                    PDF
                  </span>
                  <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/35 group-hover:opacity-100">
                    <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-neutral-900 shadow-lg">
                      <BookOpen className="h-4 w-4" aria-hidden />
                      View Book
                    </span>
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="line-clamp-2 sm:min-h-[2.75rem] text-base font-semibold leading-snug text-neutral-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-neutral-500">
                    {group.heading} <span className="text-neutral-300">·</span>{" "}
                    {item.size}
                  </p>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openBook(item)}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#E87717] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C9620E]"
                    >
                      <BookOpen className="h-4 w-4" aria-hidden />
                      View Book
                    </button>
                    <a
                      href={absoluteFileUrl(item.file)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Download ${item.title} (${item.size})`}
                      title={`Download (${item.size})`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 transition-colors hover:border-[#E87717] hover:text-[#E87717]"
                    >
                      <Download className="h-4 w-4" aria-hidden />
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </details>
      ))}

      {active && (
        <FlipbookViewer
          key={active.file}
          title={active.title}
          url={absoluteFileUrl(active.file)}
          onClose={closeBook}
        />
      )}
    </>
  );
}
