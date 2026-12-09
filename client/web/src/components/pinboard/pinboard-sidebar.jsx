"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, ListPlus, Pin, X } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { usePinboard, usePinboardSync } from "@/hooks/use-pinboard";
import { useRefreshProducts } from "@/hooks/use-refresh-products";
import { resolveFileUrl } from "@/utils/resolve-file-url";
import PinboardSendForm from "@/components/pinboard/pinboard-send-form";

const fieldClass =
  "w-full rounded-md border border-neutral-300 bg-white px-4 py-3 text-[15px] text-neutral-900 placeholder:text-neutral-500 focus:border-neutral-900 focus:outline-none";

const STEPS = [
  {
    title: "Spot & tap the pin",
    text: "As you browse, tap the pin on any product or project photo you like.",
  },
  {
    title: "It lands on your board",
    text: "Every item you pin is collected here, ready to review. Add a note to any of them.",
  },
  {
    title: "Add your name & email",
    text: "Give your board a project name and your email so we know who it is from.",
  },
  {
    title: "Get a tailored quote",
    text: "Email the board to our team and we will come back with a quote for exactly these items.",
  },
];

// Shown while the board is empty: explains the feature in four steps.
function HowItWorks() {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <span className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white">
        <span className="h-1.5 w-1.5 rounded-full bg-[#2fb36a]" aria-hidden="true" />
        How it works
      </span>

      <h3 className="mt-4 text-[24px] font-bold leading-tight text-neutral-900">
        Build your board, get a tailored quote
      </h3>
      <p className="mt-2 text-[15px] leading-relaxed text-neutral-600">
        Collect the Natraj products and projects you love as you browse, then
        send the board to our team. Four simple steps, no account needed.
      </p>

      <div className="mt-5 flex items-center gap-4 rounded-xl bg-[#f3f3f2] px-4 py-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white shadow-sm">
          <Pin className="h-5 w-5 text-neutral-900" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <p className="text-[14px] text-neutral-600">
          This is the button to look for. Tap it on any item to pin it.
        </p>
      </div>

      <ol className="relative mt-6 space-y-5">
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-[15px] top-3 w-px bg-neutral-200"
        />
        {STEPS.map((step, i) => (
          <li key={step.title} className="relative flex gap-4">
            <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-[13px] font-bold text-white">
              {i + 1}
            </span>
            <div>
              <p className="text-[16px] font-semibold text-neutral-900">{step.title}</p>
              <p className="mt-0.5 text-[14px] leading-relaxed text-neutral-600">
                {step.text}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex gap-3 rounded-xl bg-[#f3f3f2] px-4 py-3 text-[14px] leading-relaxed text-neutral-600">
        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2fb36a]" aria-hidden="true" />
        <p>
          <strong className="font-semibold text-neutral-900">No login needed.</strong>{" "}
          Start pinning right away. Your board stays on this device, and you
          add your email only when you send it to us.
        </p>
      </div>
    </div>
  );
}

function PinRow({ pin, onNavigate, onRemove, onNote }) {
  const [noteOpen, setNoteOpen] = useState(Boolean(pin.note));

  return (
    <li className="flex gap-4 rounded-md bg-white p-4 shadow-sm">
      <div className="relative h-24 w-28 shrink-0 overflow-hidden rounded bg-neutral-100">
        {pin.image ? (
          <Image
            src={pin.image}
            alt={pin.title}
            fill
            sizes="112px"
            className="object-cover"
          />
        ) : null}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={pin.href || "#"}
            onClick={onNavigate}
            className="text-[16px] font-semibold leading-snug text-neutral-900 hover:text-[#E87717]"
          >
            {pin.title}
          </Link>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${pin.title} from Pinboard`}
            className="shrink-0 text-neutral-400 transition-colors hover:text-neutral-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-1 text-[14px] capitalize tracking-wide text-neutral-500">
          {pin.subtitle || pin.type}
        </p>

        {noteOpen ? (
          <textarea
            value={pin.note || ""}
            onChange={(e) => onNote(e.target.value)}
            rows={2}
            maxLength={300}
            placeholder="Write a note (size, colour, quantity...)"
            className="mt-2 w-full resize-none rounded border border-neutral-300 px-3 py-2 text-[14px] focus:border-neutral-900 focus:outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => setNoteOpen(true)}
            className="mt-2 inline-flex items-center gap-1.5 text-[14px] text-neutral-700 hover:text-neutral-900"
          >
            <ListPlus className="h-4 w-4" aria-hidden="true" />
            Add Note
          </button>
        )}
      </div>
    </li>
  );
}

export default function PinboardSidebar() {
  // The one place that syncs the pinboard with localStorage.
  usePinboardSync();

  const { pins, isOpen, openPinboard, closePinboard, removePin, patchPin, setNote, clearPins } =
    usePinboard();

  // On open: drop deleted products, refresh names and photos.
  useRefreshProducts({
    scope: "pins",
    isOpen,
    items: pins.filter((p) => p.type === "product"),
    toRef: (pin) => ({ slug: pin.href?.split("/").pop() }),
    onGone: (pin) => removePin(pin.key),
    onUpdate: (pin, product) =>
      patchPin(pin.key, {
        title: product.title,
        image: resolveFileUrl(product.thumbnail || product.hero?.images?.[0]) || pin.image,
      }),
  });

  // board -> details (contact form) -> sent
  const [step, setStep] = useState("board");
  const [projectName, setProjectName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});

  const close = () => {
    closePinboard();
    if (step === "sent") setStep("board");
  };

  const goToDetails = () => {
    const next = {};
    if (projectName.trim().length < 2) next.name = "Please give your project a name";
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = "Enter a valid email address";
    setErrors(next);
    if (Object.keys(next).length === 0) setStep("details");
  };

  const onSent = () => {
    clearPins();
    setProjectName("");
    setStep("sent");
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => (open ? openPinboard() : close())}>
      <SheetContent
        showCloseButton={false}
        className="z-[99999] flex w-full flex-col gap-0 bg-[#f3f3f2] p-0 text-neutral-900 sm:max-w-[440px]"
      >
        <SheetHeader className="flex-row items-center justify-between border-b border-neutral-200 bg-white px-6 py-5">
          <SheetTitle className="text-[22px] font-semibold text-neutral-900">
            Virtual Pinboard
          </SheetTitle>
          <button
            type="button"
            onClick={close}
            aria-label="Close Pinboard"
            className="text-neutral-500 transition-colors hover:text-neutral-900"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </SheetHeader>

        {step === "sent" && (
          <>
            <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
              <CheckCircle2 className="mb-4 h-14 w-14 text-green-600" aria-hidden="true" />
              <h3 className="text-[22px] font-bold text-neutral-900">Pinboard sent!</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-neutral-600">
                Thank you. Our team has your board and will get back to you
                shortly with a tailored quote.
              </p>
            </div>
            <div className="border-t border-neutral-200 px-5 pb-6 pt-5">
              <button
                type="button"
                onClick={close}
                className="w-full rounded-md bg-neutral-900 px-5 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#E87717]"
              >
                Done
              </button>
            </div>
          </>
        )}

        {step === "details" && pins.length > 0 && (
          <PinboardSendForm
            projectName={projectName.trim()}
            email={email.trim()}
            pins={pins}
            onBack={() => setStep("board")}
            onSent={onSent}
          />
        )}

        {(step === "board" || (step === "details" && pins.length === 0)) && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5">
              {pins.length === 0 ? (
                <HowItWorks />
              ) : (
                <ul className="space-y-4">
                  {pins.map((pin) => (
                    <PinRow
                      key={pin.key}
                      pin={pin}
                      onNavigate={close}
                      onRemove={() => removePin(pin.key)}
                      onNote={(note) => setNote(pin.key, note)}
                    />
                  ))}
                </ul>
              )}
            </div>

            {pins.length === 0 && (
              <div className="border-t border-neutral-200 bg-[#f3f3f2] px-5 pb-6 pt-5">
                <Link
                  href="/products"
                  onClick={close}
                  className="flex w-full items-center justify-center rounded-md bg-neutral-900 px-5 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#E87717]"
                >
                  Browse items to pin
                </Link>
              </div>
            )}

            {pins.length > 0 && (
              <div className="space-y-3 border-t border-neutral-200 bg-[#f3f3f2] px-5 pb-6 pt-5">
                <div>
                  <input
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Project Name"
                    aria-label="Project name"
                    className={fieldClass}
                  />
                  {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
                </div>
                <div>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    aria-label="Email address"
                    className={fieldClass}
                  />
                  {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
                </div>

                <button
                  type="button"
                  onClick={goToDetails}
                  className="flex w-full items-center justify-center rounded-md bg-neutral-900 px-5 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#E87717]"
                >
                  Save Project And Continue
                </button>

                <button
                  type="button"
                  onClick={clearPins}
                  className="w-full text-center text-[14px] text-neutral-500 underline-offset-2 hover:text-neutral-900 hover:underline"
                >
                  Clear Pinboard
                </button>
              </div>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
