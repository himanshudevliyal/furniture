"use client";

import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ChevronLeft, Send } from "lucide-react";
import { z } from "zod";

import { createPinboardInquiry } from "@/services/pinboard-inquiry-service";
import { handleError } from "@/lib/handle-error-toast";
import Recaptcha, {
  RECAPTCHA_MESSAGE,
  recaptchaEnabled,
} from "@/components/form/recaptcha";
import { trackQuoteConversion } from "@/lib/ads";

// Same rules as the server (validation-schema/pinboard-inquiry-schema.js).
const detailsSchema = z.object({
  full_name: z.string().trim().optional(),
  company_name: z.string().trim().optional(),
  email: z.string().trim().email("Invalid email address"),
  contact_number: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit contact number"),
  city: z.string().trim().optional(),
  state: z.string().trim().optional(),
  message: z.string().trim().optional(),
});

const fieldClass =
  "w-full rounded-md border border-neutral-300 bg-white px-4 py-3 text-[15px] text-neutral-900 placeholder:text-neutral-500 focus:border-neutral-900 focus:outline-none";

// What the server stores for each pin: products by id, project photos as-is.
export function toInquiryItems(pins) {
  return pins.map((p) => ({
    type: p.type,
    ...(p.type === "product" ? { product_id: String(p.key).replace(/^product:/, "") } : {}),
    title: p.title,
    subtitle: p.subtitle || "",
    image: p.image || "",
    href: p.href || "",
    note: p.note || "",
  }));
}

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="sr-only">{label}</span>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </label>
  );
}

// Step 2: contact details, then send. `scrollRef` area + sticky footer are
// laid out by the parent panel; this renders both parts.
export default function PinboardSendForm({
  projectName,
  email,
  pins,
  onBack,
  onSent,
}) {
  const captchaRef = useRef(null);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaError, setCaptchaError] = useState("");
  const [errors, setErrors] = useState({});
  const [values, setValues] = useState({
    full_name: "",
    company_name: "",
    email,
    contact_number: "",
    city: "",
    state: "",
    message: "",
  });

  const set = (name) => (e) => setValues((v) => ({ ...v, [name]: e.target.value }));

  const mutation = useMutation({
    mutationFn: createPinboardInquiry,
    onSuccess: () => {
      trackQuoteConversion();
      onSent();
    },
    onError: (error) => handleError(error, "Failed to send your Pinboard"),
    // A reCAPTCHA token works only once.
    onSettled: () => captchaRef.current?.reset(),
  });

  const submit = (e) => {
    e.preventDefault();

    const parsed = detailsSchema.safeParse(values);
    if (!parsed.success) {
      const next = {};
      for (const issue of parsed.error.issues) next[issue.path[0]] ??= issue.message;
      setErrors(next);
      return;
    }
    setErrors({});

    if (recaptchaEnabled && !captchaToken) {
      setCaptchaError(RECAPTCHA_MESSAGE);
      return;
    }

    mutation.mutate({
      ...parsed.data,
      project_name: projectName,
      items: toInquiryItems(pins),
      recaptcha_token: captchaToken,
    });
  };

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 text-[14px] text-neutral-600 hover:text-neutral-900"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Back to my board
        </button>

        <div className="rounded-md bg-white px-4 py-3 shadow-sm">
          <p className="text-[13px] uppercase tracking-wide text-neutral-500">Project</p>
          <p className="text-[16px] font-semibold text-neutral-900">{projectName}</p>
          <p className="text-[14px] text-neutral-600">
            {pins.length} pinned {pins.length === 1 ? "item" : "items"}
          </p>
        </div>

        <Field label="Full name (optional)" error={errors.full_name}>
          <input value={values.full_name} onChange={set("full_name")} placeholder="Full Name (optional)" className={fieldClass} />
        </Field>
        <Field label="Company name (optional)" error={errors.company_name}>
          <input value={values.company_name} onChange={set("company_name")} placeholder="Company Name (optional)" className={fieldClass} />
        </Field>
        <Field label="Email address" error={errors.email}>
          <input type="email" value={values.email} onChange={set("email")} placeholder="Email Address" className={fieldClass} />
        </Field>
        <Field label="Contact number" error={errors.contact_number}>
          <input inputMode="numeric" value={values.contact_number} onChange={set("contact_number")} placeholder="10-digit mobile number" className={fieldClass} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="City (optional)" error={errors.city}>
            <input value={values.city} onChange={set("city")} placeholder="City (optional)" className={fieldClass} />
          </Field>
          <Field label="State (optional)" error={errors.state}>
            <input value={values.state} onChange={set("state")} placeholder="State (optional)" className={fieldClass} />
          </Field>
        </div>
        <Field label="Message (optional)" error={errors.message}>
          <textarea
            value={values.message}
            onChange={set("message")}
            rows={3}
            placeholder="Anything else about your requirement (optional)"
            className={`${fieldClass} resize-none`}
          />
        </Field>

        <Recaptcha
          ref={captchaRef}
          error={captchaError}
          onChange={(token) => {
            setCaptchaToken(token);
            if (token) setCaptchaError("");
          }}
        />
      </div>

      <div className="border-t border-neutral-200 bg-[#f3f3f2] px-5 pb-6 pt-5">
        <button
          type="submit"
          disabled={mutation.isPending}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-neutral-900 px-5 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-[#E87717] disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {mutation.isPending ? "Sending..." : "Send My Pinboard"}
        </button>
      </div>
    </form>
  );
}
