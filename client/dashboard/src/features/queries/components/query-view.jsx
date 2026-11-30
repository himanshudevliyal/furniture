"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  CalendarDays,
  Loader2,
  Mail,
  Paperclip,
  Phone,
  Trash2,
} from "lucide-react";
import config from "@/config";
import { useQueryItem } from "@/hooks/use-queries";

const reasonLabels = {
  domestic_sales_enquiry: "Domestic Sales Enquiry",
  export_sales_enquiry: "Export Sales Enquiry",
  after_sales_services: "After Sales Services",
  career: "Career",
  become_a_vendor: "Become a Vendor",
};

function getInitials(name = "") {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function SectionLabel({ children }) {
  return (
    <p className="text-muted-foreground mb-3 text-xs font-medium uppercase tracking-widest">
      {children}
    </p>
  );
}

// One contact line: icon + small label + (optionally clickable) value
function ContactItem({ icon: Icon, label, value, href }) {
  return (
    <div className="bg-muted/40 flex items-start gap-3 rounded-lg border px-4 py-3">
      <span className="bg-background text-muted-foreground mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-muted-foreground text-xs">{label}</p>
        {value ? (
          href ? (
            <a
              href={href}
              className="text-foreground block break-all text-sm font-medium hover:underline"
            >
              {value}
            </a>
          ) : (
            <p className="text-sm font-medium">{value}</p>
          )
        ) : (
          <p className="text-muted-foreground text-sm">Not provided</p>
        )}
      </div>
    </div>
  );
}

export default function QueryView({ id, onDelete, isDeleting }) {
  const { data, isLoading, isError } = useQueryItem(id);

  if (isLoading)
    return <div className="text-muted-foreground p-6 text-sm">Loading...</div>;
  if (isError)
    return (
      <div className="text-destructive p-6 text-sm">Failed to load query.</div>
    );

  return (
    <div className="border-border bg-card overflow-hidden rounded-xl border shadow-sm">
      {/* Header */}
      <div className="border-border flex flex-wrap items-center gap-4 border-b px-6 py-5">
        <div className="bg-primary/10 text-primary flex size-12 shrink-0 items-center justify-center rounded-full text-base font-semibold">
          {getInitials(data.name) || "?"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-semibold leading-tight">
            {data.name}
          </p>
          {data.subject && (
            <p className="text-muted-foreground mt-0.5 truncate text-sm">
              {data.subject}
            </p>
          )}
        </div>

        {data.reason && (
          <Badge variant="outline" className="capitalize">
            {reasonLabels[data.reason] || data.reason}
          </Badge>
        )}
      </div>

      {/* Body */}
      <div className="space-y-7 px-6 py-6">
        <div>
          <SectionLabel>Contact details</SectionLabel>
          <div className="grid gap-3 sm:grid-cols-2">
            <ContactItem
              icon={Mail}
              label="Email"
              value={data.email}
              href={data.email ? `mailto:${data.email}` : undefined}
            />
            <ContactItem
              icon={Phone}
              label="Phone"
              value={data.phone}
              href={data.phone ? `tel:${data.phone}` : undefined}
            />
          </div>
        </div>

        <div>
          <SectionLabel>Message</SectionLabel>
          {data.message ? (
            <div className="bg-muted/40 rounded-lg border px-4 py-3">
              <p className="whitespace-pre-line text-sm leading-relaxed">
                {data.message}
              </p>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm italic">
              No message provided.
            </p>
          )}
        </div>

        {data.attachment && (
          <div>
            <SectionLabel>Attachment</SectionLabel>
            <a
              href={`${config.file_base}/${data.attachment}`}
              target="_blank"
              rel="noreferrer"
              className="text-primary inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium hover:underline"
            >
              <Paperclip className="size-4" />
              View attachment
            </a>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-border bg-muted/20 flex items-center justify-between gap-3 border-t px-6 py-4">
        <span className="text-muted-foreground inline-flex items-center gap-2 text-sm">
          <CalendarDays className="size-4" />
          Received {format(new Date(data.created_at), "MMM d, yyyy · h:mm a")}
        </span>
        <Button
          variant="destructive"
          size="sm"
          onClick={onDelete}
          disabled={isDeleting}
        >
          {isDeleting ? <Loader2 className="animate-spin" /> : <Trash2 />}
          Delete
        </Button>
      </div>
    </div>
  );
}
