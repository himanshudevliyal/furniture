"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  LayoutGrid,
  Loader2,
  Expand,
  Shrink,
  Volume2,
  VolumeX,
  MoveHorizontal,
  Scan,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

// Page flip engine: StPageFlip (MIT). PDF rendering: PDF.js (Apache-2.0).
// Both are imported inside effects, so nothing here is in the main bundle
// until a visitor actually opens a resource.

const ZOOM_STEPS = [1, 1.5, 2, 3];
const RENDER_AHEAD = 3; // pages rendered on each side of the current one
const KEEP_RADIUS = 6; // pages further away than this are released
const MAX_RENDER_WIDTH = 2400;
const SINGLE_PAGE_BREAKPOINT = 700;

// A short paper "swish" built as a tiny WAV in memory (no sound file to load).
// It is played through an <audio> element on purpose: unlike Web Audio, that
// still plays on iPhones when the silent switch is on, and it can be
// unlocked by the first tap.
function buildFlipWavUrl() {
  const rate = 22050;
  const n = Math.floor(rate * 0.32);
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + n * 2, true);
  str(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, n * 2, true);
  let lp = 0;
  let slow = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n;
    lp += (0.55 - 0.4 * t) * (Math.random() * 2 - 1 - lp);
    slow += 0.03 * (lp - slow);
    const env = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.15)), 0.8) * Math.pow(1 - t, 1.3);
    const x = Math.max(-1, Math.min(1, (lp - slow) * env * 2.4));
    v.setInt16(44 + i * 2, x * 32767, true);
  }
  return URL.createObjectURL(new Blob([buf], { type: "audio/wav" }));
}

// Starts rendering one flipbook page. A page is a whole PDF page, one half of
// a printed spread, or one slice of a very tall page, so that every page in
// the book ends up with the same shape.
async function startRender(doc, item, targetW) {
  const pg = await doc.getPage(item.p);
  const base = pg.getViewport({ scale: 1 });
  let w = base.width;
  let h = base.height;
  let shiftX = 0;
  let shiftY = 0;
  if (item.slice !== undefined) {
    h = item.sliceH;
    shiftY = item.slice * item.sliceH;
  } else if (item.half) {
    w = base.width / 2;
    shiftX = item.half === "r" ? w : 0;
  }
  const scale = targetW / w;
  const vp = pg.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * scale);
  canvas.height = Math.ceil(h * scale);
  const task = pg.render({
    canvasContext: canvas.getContext("2d"),
    viewport: vp,
    transform: [1, 0, 0, 1, -shiftX * scale, -shiftY * scale],
    background: "#ffffff",
  });
  return { canvas, task };
}

function Thumb({ pdf, item, index, ratio, active, onClick }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !pdf) return;
    let cancelled = false;
    let task = null;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting || doneRef.current) return;
        doneRef.current = true;
        io.disconnect();
        (async () => {
          try {
            const r = await startRender(pdf, item, 150);
            task = r.task;
            await task.promise;
            const canvas = canvasRef.current;
            if (!canvas || cancelled) return;
            canvas.width = r.canvas.width;
            canvas.height = r.canvas.height;
            canvas.getContext("2d").drawImage(r.canvas, 0, 0);
          } catch {
            /* cancelled or destroyed */
          }
        })();
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      try {
        task?.cancel();
      } catch {}
    };
  }, [pdf, item]);

  return (
    <button
      ref={wrapRef}
      type="button"
      onClick={onClick}
      aria-label={`Go to page ${index + 1}`}
      aria-current={active ? "page" : undefined}
      className={`group flex flex-col items-center gap-1.5 rounded-md p-1.5 text-white/70 transition-colors hover:text-white ${
        active ? "bg-white/15 text-white" : ""
      }`}
    >
      <span
        className="block w-full overflow-hidden rounded-sm bg-white/90 ring-1 ring-white/20"
        style={{ aspectRatio: ratio || 0.75 }}
      >
        <canvas ref={canvasRef} className="h-full w-full object-contain" />
      </span>
      <span className="text-xs">{index + 1}</span>
    </button>
  );
}

function ToolButton({ label, onClick, disabled, active, className = "", children }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={`flex h-11 w-full items-center justify-center rounded-lg bg-white/[0.06] text-white transition-colors hover:bg-white/15 disabled:opacity-35 disabled:hover:bg-transparent sm:h-9 sm:w-9 sm:shrink-0 sm:rounded-full sm:bg-transparent ${
        active ? "!bg-white/25" : ""
      } ${className}`}
    >
      {children}
    </button>
  );
}

export default function FlipbookViewer({ title, url, onClose }) {
  const rootRef = useRef(null);
  const stageRef = useRef(null);
  const bookHostRef = useRef(null);
  const flipRef = useRef(null);
  const pdfRef = useRef(null);
  const pagesRef = useRef([]); // page elements: { el, canvas }
  const renderedRef = useRef(new Map()); // index -> rendered pixel width
  const runRef = useRef(0);
  const renderTimerRef = useRef(null);
  const swipeRef = useRef(null);
  const audioRef = useRef(null);
  const mutedRef = useRef(false);
  const tasksRef = useRef(new Set());
  const pageRef = useRef(0);

  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [pdf, setPdf] = useState(null);
  const [meta, setMeta] = useState({ pages: 0, pdfPages: 0, map: [], spread: false, ratio: 0.7 });
  const [page, setPage] = useState(0);
  useEffect(() => {
    pageRef.current = page;
  }, [page]);
  const [zoom, setZoom] = useState(1);
  const [fitWidth, setFitWidth] = useState(false);
  const [thumbs, setThumbs] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [immersive, setImmersive] = useState(false);
  const [muted, setMuted] = useState(() => {
    try {
      return window.localStorage.getItem("flipbook-muted") === "1";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const pendingUnlockRef = useRef(false);
  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      const el = new Audio(buildFlipWavUrl());
      el.preload = "auto";
      el.volume = 0.8;
      audioRef.current = el;
    }
    return audioRef.current;
  }, []);

  const playSound = useCallback(() => {
    if (mutedRef.current) return;
    try {
      const el = getAudio();
      pendingUnlockRef.current = false; // a real flip beats the silent unlock
      el.muted = false;
      el.currentTime = 0;
      const p = el.play();
      if (p && p.catch) p.catch(() => {});
    } catch {
      /* audio is optional */
    }
  }, [getAudio]);

  // Browsers only allow sound after a tap: unlock the element on the first one
  const unlockedRef = useRef(false);
  const unlockAudio = useCallback(() => {
    if (unlockedRef.current) return;
    unlockedRef.current = true;
    try {
      const el = getAudio();
      el.muted = true;
      pendingUnlockRef.current = true;
      const p = el.play();
      const done = () => {
        if (!pendingUnlockRef.current) return;
        pendingUnlockRef.current = false;
        el.pause();
        el.currentTime = 0;
        el.muted = false;
      };
      if (p && p.then) p.then(done).catch(() => {
        el.muted = false;
        unlockedRef.current = false;
      });
      else done();
    } catch {}
  }, [getAudio]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      try {
        window.localStorage.setItem("flipbook-muted", next ? "1" : "0");
      } catch {}
      return next;
    });
  }, []);
  const [stage, setStage] = useState({ w: 0, h: 0 });


  // 1. Load the PDF (range requests: only what is needed is downloaded)
  useEffect(() => {
    let cancelled = false;
    let task = null;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        task = pdfjs.getDocument({
          url,
          // bigger chunks = fewer round trips; the rest of the file streams in
          // the background while the visible pages are served first
          rangeChunkSize: 1048576,
        });
        const doc = await task.promise;
        if (cancelled) {
          doc.destroy();
          return;
        }
        const first = await doc.getPage(1);
        const vp = first.getViewport({ scale: 1 });
        pdfRef.current = doc;
        setPdf(doc);
        const full = vp.width / vp.height;
        const map = [];
        let ratio = full;
        let spread = false;
        if (full < 0.4) {
          // very tall single pages: cut into book-sized pieces
          ratio = 0.7;
          for (let n = 1; n <= doc.numPages; n++) {
            const pg = n === 1 ? first : await doc.getPage(n);
            const v = pg.getViewport({ scale: 1 });
            const sliceH = v.width / ratio;
            const count = Math.max(1, Math.ceil(v.height / sliceH - 0.02));
            for (let k = 0; k < count; k++) map.push({ p: n, slice: k, sliceH });
          }
        } else if (full > 1.9) {
          // printed spreads (two pages on one wide PDF page): split in two
          spread = true;
          ratio = full / 2;
          for (let n = 1; n <= doc.numPages; n++) {
            map.push({ p: n, half: "l" }, { p: n, half: "r" });
          }
        } else {
          for (let n = 1; n <= doc.numPages; n++) map.push({ p: n });
        }
        if (cancelled) {
          doc.destroy();
          return;
        }
        setMeta({ pdfPages: doc.numPages, pages: map.length, map, spread, ratio });
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
      try {
        task?.destroy();
      } catch {}
      pdfRef.current = null;
    };
  }, [url]);

  // 2. Track the available stage size
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setStage({ w: el.clientWidth, h: el.clientHeight });
    });
    ro.observe(el);
    setStage({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  // Layout: single page on phones, an open book (two pages) otherwise
  const layout = useMemo(() => {
    const single =
      stage.w < SINGLE_PAGE_BREAKPOINT || (!meta.spread && meta.ratio > 1.15);
    const pad = single ? 12 : 40;
    const availW = Math.max(stage.w - pad * 2, 120);
    const availH = Math.max(stage.h - pad * 2, 120);
    const spread = single ? 1 : 2;
    let pageH;
    if (fitWidth) pageH = availW / spread / meta.ratio;
    else pageH = Math.min(availH, availW / spread / meta.ratio);
    const pageW = pageH * meta.ratio;
    return {
      single,
      pageW: Math.round(pageW),
      pageH: Math.round(pageH),
      bookW: Math.round(pageW * spread * zoom),
      bookH: Math.round(pageH * zoom),
      pad,
    };
  }, [stage.w, stage.h, meta.ratio, meta.spread, fitWidth, zoom]);

  // 3. Render pages around the current one (progressively, with a cache)
  const renderAround = useCallback(async () => {
    const doc = pdfRef.current;
    const els = pagesRef.current;
    if (!doc || !els.length || !layout.pageW) return;
    const run = ++runRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = layout.pageW * zoom;
    const target = Math.min(
      MAX_RENDER_WIDTH,
      Math.ceil((cssW * dpr) / 300) * 300,
    );
    const current = pageRef.current;

    // release pages that are far away to keep memory low
    renderedRef.current.forEach((_, idx) => {
      if (Math.abs(idx - current) > KEEP_RADIUS && els[idx]) {
        els[idx].canvas.width = 0;
        els[idx].canvas.height = 0;
        els[idx].el.classList.remove("is-ready");
        renderedRef.current.delete(idx);
      }
    });

    const order = [];
    for (let d = 0; d <= RENDER_AHEAD; d++) {
      for (const idx of d === 0 ? [current] : [current + d, current - d]) {
        if (idx >= 0 && idx < els.length) order.push(idx);
      }
    }
    // the visible spread's partner page first
    const pairStart = meta.spread ? 0 : 1; // cover-less books pair (0,1),(2,3)...
    const partner = layout.single
      ? -1
      : current % 2 === pairStart
        ? current + 1
        : current - 1;
    if (partner >= 0 && partner < els.length) order.splice(1, 0, partner);

    // Two passes: a quick low-resolution preview of every nearby page first,
    // then the sharp version. Pages never stay blank for long.
    const queue = [];
    const preview = Math.min(target, 480);
    const unique = [...new Set(order)];
    if (preview < target) unique.forEach((idx) => queue.push([idx, preview]));
    unique.forEach((idx) => queue.push([idx, target]));

    for (const [idx, want] of queue) {
      if (run !== runRef.current) return; // a newer pass took over
      const have = renderedRef.current.get(idx) || 0;
      if (have >= want * 0.95) continue;
      try {
        const item = meta.map[idx];
        if (!item) continue;
        const { canvas: off, task } = await startRender(doc, item, want);
        tasksRef.current.add(task);
        await task.promise;
        tasksRef.current.delete(task);
        const dst = els[idx]?.canvas;
        if (!dst || !pdfRef.current) return;
        dst.width = off.width;
        dst.height = off.height;
        dst.getContext("2d").drawImage(off, 0, 0);
        renderedRef.current.set(idx, off.width);
        els[idx].el.classList.add("is-ready");
      } catch {
        /* render cancelled (navigation / unmount) */
      }
    }
  }, [layout.pageW, layout.single, zoom, meta.spread, meta.map]);

  // 4. Build the flip engine once the document and stage are ready
  useEffect(() => {
    if (status !== "ready" || !pdf || !layout.pageW) return;
    const host = bookHostRef.current;
    if (!host) return;
    let disposed = false;

    // blank page shells (canvases are filled lazily)
    if (pagesRef.current.length !== meta.pages) {
      pagesRef.current = Array.from({ length: meta.pages }, (_, i) => {
        const el = document.createElement("div");
        el.className = "flipbook-page";
        if (!meta.spread && (i === 0 || i === meta.pages - 1)) el.setAttribute("data-density", "hard");
        const canvas = document.createElement("canvas");
        el.appendChild(canvas);
        return { el, canvas };
      });
      renderedRef.current.clear();
    }

    (async () => {
      const { PageFlip } = await import("page-flip");
      if (disposed) return;
      const inner = document.createElement("div");
      host.appendChild(inner);
      const flip = new PageFlip(inner, {
        width: layout.pageW,
        height: layout.pageH,
        size: "stretch",
        minWidth: Math.max(120, Math.floor(layout.pageW * 0.6)),
        maxWidth: 4000,
        minHeight: Math.max(40, Math.floor(layout.pageH * 0.5)),
        maxHeight: 6000,
        showCover: !meta.spread,
        usePortrait: true,
        startPage: Math.min(pageRef.current, meta.pages - 1),
        maxShadowOpacity: 0.45,
        flippingTime: 700,
        drawShadow: true,
        showPageCorners: true,
        disableFlipByClick: true,
        mobileScrollSupport: true,
        swipeDistance: 25,
      });
      flip.loadFromHTML(pagesRef.current.map((p) => p.el));
      flip.on("changeState", (e) => {
        if (e.data === "flipping") playSound();
      });
      flip.on("flip", (e) => {
        setPage(e.data);
        pageRef.current = e.data;
        clearTimeout(renderTimerRef.current);
        renderTimerRef.current = setTimeout(() => renderAround(), 120);
      });
      flipRef.current = { flip, inner };
      renderAround();
    })();

    return () => {
      disposed = true;
      const cur = flipRef.current;
      if (cur) {
        try {
          // detach our page elements so they survive a rebuild
          pagesRef.current.forEach((p) => p.el.remove());
          cur.flip.destroy();
        } catch {}
        cur.inner.remove();
        flipRef.current = null;
      }
    };
    // rebuild only when the document or the single/double layout changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, pdf, meta.pages, meta.spread, layout.single, layout.pageW > 0]);

  // Resize the book when zoom / fit / window size change
  useEffect(() => {
    const cur = flipRef.current;
    if (!cur) return;
    window.dispatchEvent(new Event("resize"));
    renderAround();
  }, [layout.bookW, layout.bookH, renderAround]);

  // Cleanup rendering work on unmount
  useEffect(
    () => () => {
      runRef.current++;
      tasksRef.current.forEach((t) => {
        try {
          t.cancel();
        } catch {}
      });
      tasksRef.current.clear();
      pagesRef.current.forEach((p) => {
        p.canvas.width = 0;
        p.canvas.height = 0;
      });
      pagesRef.current = [];
      pdfRef.current?.destroy();
      try {
        const el = audioRef.current;
        if (el) {
          el.pause();
          URL.revokeObjectURL(el.src);
        }
      } catch {}
      audioRef.current = null;
    },
    [],
  );

  const next = useCallback(() => flipRef.current?.flip.flipNext(), []);
  // flipPrev() does nothing in single-page (portrait) mode, so there we flip
  // to the previous page number instead
  const prev = useCallback(() => {
    const f = flipRef.current?.flip;
    if (!f) return;
    const i = f.getCurrentPageIndex();
    if (i <= 0) return;
    if (f.getOrientation() === "portrait") {
      // brief cross-fade so the jump back does not feel abrupt
      const host = bookHostRef.current;
      if (host) {
        host.style.transition = "opacity 140ms ease";
        host.style.opacity = "0.15";
        playSound();
        setTimeout(() => {
          f.turnToPage(i - 1);
          host.style.opacity = "1";
        }, 140);
      } else {
        f.turnToPage(i - 1);
      }
    } else {
      f.flipPrev();
    }
  }, [playSound]);
  const goTo = useCallback((i) => {
    flipRef.current?.flip.flip(i);
    if (window.innerWidth < SINGLE_PAGE_BREAKPOINT) setThumbs(false);
  }, []);

  const zoomBy = useCallback((dir) => {
    setFitWidth(false);
    setZoom((z) => {
      const i = ZOOM_STEPS.findIndex((s) => s >= z - 0.01);
      const nextI = Math.min(Math.max((i < 0 ? 0 : i) + dir, 0), ZOOM_STEPS.length - 1);
      return ZOOM_STEPS[nextI];
    });
  }, []);

  // Real fullscreen where the browser supports it (desktop, Android). iPhone
  // Safari has no element fullscreen, so there we fall back to an immersive
  // mode that hides the title bar and gives the book the whole screen.
  const toggleFullscreen = useCallback(() => {
    const el = rootRef.current;
    if (!el) return;
    const active = document.fullscreenElement || document.webkitFullscreenElement;
    if (active) {
      (document.exitFullscreen || document.webkitExitFullscreen)?.call(document);
      return;
    }
    if (immersive) {
      setImmersive(false);
      return;
    }
    const request = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!request) {
      setImmersive(true);
      return;
    }
    try {
      const result = request.call(el);
      if (result && result.catch) result.catch(() => setImmersive(true));
    } catch {
      setImmersive(true);
    }
  }, [immersive]);

  useEffect(() => {
    const onChange = () =>
      setFullscreen(!!(document.fullscreenElement || document.webkitFullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  // Keyboard support
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "+" || e.key === "=") zoomBy(1);
      else if (e.key === "-") zoomBy(-1);
      else if (e.key === "Home") goTo(0);
      else if (e.key === "End") goTo(meta.pages - 1);
      else if (e.key === "Escape" && !document.fullscreenElement) onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, zoomBy, goTo, meta.pages, onClose]);

  // lock page scroll while the viewer is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    rootRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      if (document.fullscreenElement) document.exitFullscreen?.();
    };
  }, []);

  const onDoubleClick = () => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    setFitWidth(false);
    setZoom((z) => (z > 1 ? 1 : 2));
  };

  const spreadLabel = (() => {
    if (!meta.pages) return "";
    if (layout.single) return `${page + 1}`;
    if (!meta.spread && (page === 0 || page >= meta.pages - 1)) return `${page + 1}`;
    const left = meta.spread ? page - (page % 2) : page % 2 === 1 ? page : page - 1;
    return `${left + 1}-${Math.min(left + 2, meta.pages)}`;
  })();

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      role="dialog"
      onPointerDownCapture={unlockAudio}
      aria-modal="true"
      aria-label={`${title} flipbook`}
      className="fixed inset-0 z-[10000] flex flex-col text-white outline-none backdrop-blur-2xl backdrop-saturate-150"
      // plain rgba: older iPhones (before iOS 16.2) drop Tailwind's color-mix
      // backgrounds, which left the viewer see-through with invisible buttons
      style={{ backgroundColor: "rgba(16, 16, 15, 0.72)" }}
    >
      {/* Top bar */}
      <div
        className={`h-14 shrink-0 items-center gap-2 border-b border-white/10 px-3 sm:px-5 ${
          immersive ? "hidden" : "flex"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-white/15"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Back to Resources</span>
          <span className="sm:hidden">Back</span>
        </button>
        <h2 className="min-w-0 flex-1 truncate text-center text-sm font-medium text-white/90 sm:text-base">
          {title}
        </h2>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          download
          aria-label="Download PDF"
          title="Download PDF"
          className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
        >
          <Download className="h-[18px] w-[18px]" aria-hidden />
        </a>
      </div>

      <div className="relative flex min-h-0 flex-1">
        {/* Thumbnails */}
        {thumbs && status === "ready" && (
          <aside
            aria-label="Page thumbnails"
            style={{ backgroundColor: "rgba(0, 0, 0, 0.35)" }}
            className="absolute inset-y-0 left-0 z-20 w-[150px] overflow-y-auto border-r border-white/10 p-2 backdrop-blur-md sm:static sm:w-[170px] sm:shrink-0"
          >
            <div className="grid grid-cols-1 gap-2">
              {(meta.spread
                ? Array.from({ length: meta.pdfPages }, (_, i) => ({ p: i + 1 }))
                : meta.map
              ).map((item, i) => (
                <Thumb
                  key={i}
                  pdf={pdf}
                  item={item}
                  index={i}
                  ratio={meta.spread ? meta.ratio * 2 : meta.ratio}
                  active={meta.spread ? Math.floor(page / 2) === i : i === page}
                  onClick={() => goTo(meta.spread ? i * 2 : i)}
                />
              ))}
            </div>
          </aside>
        )}

        {/* Stage */}
        <div className="relative min-w-0 flex-1">
        <div
          ref={stageRef}
          onDoubleClick={onDoubleClick}
          onTouchStart={(e) => {
            swipeRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
          }}
          onTouchEnd={(e) => {
            const start = swipeRef.current;
            swipeRef.current = null;
            if (!start || zoom !== 1 || !flipRef.current) return;
            const dx = e.changedTouches[0].clientX - start.x;
            const dy = e.changedTouches[0].clientY - start.y;
            // swipe right = previous page (StPageFlip itself handles forward)
            if (dx > 70 && Math.abs(dy) < 50 && layout.single) prev();
          }}
          className={`absolute inset-0 ${
            zoom === 1 && !fitWidth ? "overflow-hidden" : "overflow-auto"
          }`}
          style={{ touchAction: "pan-x pan-y" }}
        >
          <div
            className="flex min-h-full min-w-full items-center justify-center"
            style={{ padding: layout.pad }}
          >
            <div
              ref={bookHostRef}
              className="flipbook-host shrink-0 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.65)]"
              style={{
                width: layout.bookW || 1,
                height: layout.bookH || 1,
                visibility: status === "ready" ? "visible" : "hidden",
              }}
            />
          </div>

          {status === "loading" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/80">
              <Loader2 className="h-8 w-8 animate-spin" aria-hidden />
              <span className="text-sm">Loading document...</span>
            </div>
          )}
          {status === "error" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center">
              <p className="text-base">This document could not be loaded.</p>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#E87717] px-5 py-2 text-sm font-semibold text-white"
              >
                Open the PDF instead
              </a>
            </div>
          )}
        </div>

          {/* Side arrows */}
          {status === "ready" && (
            <>
              <button
                type="button"
                aria-label="Previous page"
                onClick={prev}
                disabled={page === 0}
                className="absolute left-2 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60 disabled:opacity-30 sm:flex"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Next page"
                onClick={next}
                disabled={page >= meta.pages - 1}
                className="absolute right-2 top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60 disabled:opacity-30 sm:flex"
              >
                <ChevronRight className="h-6 w-6" aria-hidden />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Bottom toolbar */}
      <div className="grid shrink-0 grid-cols-7 items-center gap-1.5 border-t border-white/10 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:flex sm:h-14 sm:justify-center sm:gap-2 sm:p-0">
        <ToolButton
          className="order-4 sm:order-none"
          label="Thumbnails"
          onClick={() => setThumbs((t) => !t)}
          active={thumbs}
          disabled={status !== "ready"}
        >
          <LayoutGrid className="h-[18px] w-[18px]" aria-hidden />
        </ToolButton>
        <span className="mx-1 hidden h-5 w-px bg-white/15 sm:block" />
        <ToolButton className="order-1 col-span-1 sm:order-none" label="Previous page" onClick={prev} disabled={status !== "ready" || page === 0}>
          <ChevronLeft className="h-5 w-5" aria-hidden />
        </ToolButton>
        <span
          className="order-2 col-span-5 text-center text-sm tabular-nums text-white/90 sm:order-none sm:col-span-1 sm:min-w-[88px]"
          aria-live="polite"
        >
          {status === "ready" ? `${spreadLabel} / ${meta.pages}` : "-"}
        </span>
        <ToolButton
          className="order-3 sm:order-none"
          label="Next page"
          onClick={next}
          disabled={status !== "ready" || page >= meta.pages - 1}
        >
          <ChevronRight className="h-5 w-5" aria-hidden />
        </ToolButton>
        <span className="mx-1 hidden h-5 w-px bg-white/15 sm:block" />
        <ToolButton className="order-4 sm:order-none" label="Zoom out" onClick={() => zoomBy(-1)} disabled={status !== "ready" || zoom <= 1}>
          <ZoomOut className="h-[18px] w-[18px]" aria-hidden />
        </ToolButton>
        <ToolButton className="order-4 sm:order-none" label="Zoom in" onClick={() => zoomBy(1)} disabled={status !== "ready" || zoom >= 3}>
          <ZoomIn className="h-[18px] w-[18px]" aria-hidden />
        </ToolButton>
        <ToolButton
          className="order-4 sm:order-none"
          label="Fit to screen"
          onClick={() => {
            setFitWidth(false);
            setZoom(1);
          }}
          active={!fitWidth && zoom === 1}
          disabled={status !== "ready"}
        >
          <Scan className="h-[18px] w-[18px]" aria-hidden />
        </ToolButton>
        <ToolButton
          className="order-4 sm:order-none"
          label="Fit to width"
          onClick={() => {
            setZoom(1);
            setFitWidth(true);
          }}
          active={fitWidth}
          disabled={status !== "ready"}
        >
          <MoveHorizontal className="h-[18px] w-[18px]" aria-hidden />
        </ToolButton>
        <ToolButton
          className="order-4 sm:order-none"
          label={muted ? "Turn sound on" : "Turn sound off"}
          onClick={toggleMute}
          active={false}
        >
          {muted ? (
            <VolumeX className="h-[18px] w-[18px]" aria-hidden />
          ) : (
            <Volume2 className="h-[18px] w-[18px]" aria-hidden />
          )}
        </ToolButton>
        <ToolButton className="order-4 sm:order-none" label={fullscreen || immersive ? "Exit fullscreen" : "Fullscreen"} onClick={toggleFullscreen}>
          {fullscreen || immersive ? (
            <Shrink className="h-[18px] w-[18px]" aria-hidden />
          ) : (
            <Expand className="h-[18px] w-[18px]" aria-hidden />
          )}
        </ToolButton>
      </div>

      <style>{`
        .flipbook-host > div { width: 100%; height: 100%; }
                .flipbook-page { overflow: hidden; background: #f1f1f0; }
        .flipbook-page:not(.is-ready)::after { content: "Loading page..."; position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: #8a8a87; font: 500 13px/1 system-ui, sans-serif; }
        .flipbook-page canvas { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }
      `}</style>
    </div>
  );
}
