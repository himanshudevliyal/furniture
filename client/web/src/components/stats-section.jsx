"use client";

import { useEffect, useRef, useState } from "react";

// "Natraj by the numbers": heading on the left, figures stacked on the right.
// Numbers count up and each row reveals (accent bar grows, text fades up)
// the first time the section scrolls into view.
const stats = [
  {
    value: 500,
    suffix: "+",
    label: "Clients Served",
    text: "Trusted by leading enterprises across industries.",
  },
  {
    value: 550,
    suffix: "+",
    label: "Office Spaces Delivered",
    text: "Custom workspaces designed, built, and occupied successfully.",
  },
  {
    value: 25,
    suffix: "Day",
    label: "Turnaround Time",
    text: "From bare floor to move-in with a full operational workspace ready in 25 days.",
  },
];

const DURATION_MS = 1600;

function useInView() {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, inView];
}

function CountUp({ to, run, delay = 0 }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!run) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(to);
      return;
    }
    let raf = 0;
    let start = 0;
    const timer = setTimeout(() => {
      const tick = (t) => {
        if (!start) start = t;
        const p = Math.min((t - start) / DURATION_MS, 1);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3)))); // ease-out
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [run, to, delay]);

  return <>{n}</>;
}

export default function StatsSection() {
  const [ref, inView] = useInView();

  return (
    <section ref={ref} className="w-full bg-gray-100 px-6 py-16 md:px-14 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-2 lg:gap-16">
        {/* Left: heading */}
        <div
          className={`stats-reveal max-w-xl self-center ${inView ? "is-in" : ""}`}
        >
          <span className="inline-flex items-center gap-3 text-sm font-medium uppercase tracking-[0.2em] text-[#E87717]">
            <span className="h-px w-10 bg-[#E87717]" aria-hidden />
            Our track record
          </span>
          <h2 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight text-neutral-900 sm:text-5xl lg:text-6xl">
            Natraj by the{" "}
            <span className="text-[#E87717]">numbers</span>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-neutral-600 sm:text-xl">
            Built around quality, customization and complete furniture solutions for
            modern professional workspaces.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-neutral-600 sm:text-xl">
            From the first layout to the final installation, our in-house team plans,
            manufactures and delivers every project with dependable timelines and
            after-sales care.
          </p>
          <div className="mt-8 flex items-center gap-3" aria-hidden>
            <span className="h-1 w-16 rounded-full bg-[#E87717]" />
            <span className="h-1 w-3 rounded-full bg-neutral-300" />
            <span className="h-1 w-3 rounded-full bg-neutral-300" />
          </div>
        </div>

        {/* Right: figures */}
        <ul className="relative flex flex-col gap-8 lg:gap-10">
          {/* thin full-height rule */}
          <span
            aria-hidden
            className="absolute bottom-0 left-0 top-0 w-px bg-neutral-300"
          />

          {stats.map(({ value, suffix, label, text }, i) => {
            const delay = 200 + i * 220;
            return (
              <li
                key={label}
                className={`stats-row relative grid grid-cols-1 items-center gap-3 pl-6 sm:pl-10 md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)] md:gap-8 ${
                  inView ? "is-in" : ""
                }`}
                style={{ "--d": `${delay}ms` }}
              >
                {/* orange accent bar, grows from the top */}
                <span
                  aria-hidden
                  className="stats-bar absolute bottom-0 left-0 top-0 w-[3px] bg-[#E87717]"
                />

                <div>
                  <p className="flex items-start gap-1.5 font-sans font-light leading-none tracking-tight text-neutral-900">
                    <span className="text-7xl tabular-nums sm:text-8xl lg:text-9xl">
                      <CountUp to={value} run={inView} delay={delay} />
                    </span>
                    <span
                      className={
                        suffix === "+"
                          ? "mt-2 text-2xl text-[#E87717] sm:mt-3 sm:text-3xl"
                          : "mb-2 mt-auto text-xl text-[#E87717] sm:text-2xl"
                      }
                    >
                      {suffix}
                    </span>
                  </p>
                  <p className="mt-3 text-sm text-neutral-600 sm:text-base">{label}</p>
                </div>
                <p className="max-w-xs text-xs leading-relaxed text-neutral-500 sm:text-sm">
                  {text}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
