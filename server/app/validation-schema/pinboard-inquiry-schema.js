import { z } from "zod";

const text = (max) => z.string().trim().max(max);

// One pinned thing. Products carry their id; project photos are just a
// picture + title (they have no record on the server).
const pinItemSchema = z.object({
  type: z.enum(["product", "project"], { message: "Invalid item type" }),
  product_id: z.uuid({ message: "Invalid product id" }).optional(),
  title: text(300).min(1, "Item title is required"),
  subtitle: text(300).optional().or(z.literal("")),
  image: text(1000).optional().or(z.literal("")),
  href: text(500).optional().or(z.literal("")),
  note: text(500).optional().or(z.literal("")),
}).refine((i) => i.type !== "product" || !!i.product_id, {
  message: "product_id is required for products",
  path: ["product_id"],
});

export const pinboardInquirySchema = z.object({
  project_name: text(150).min(2, "Project name must be at least 2 characters"),

  full_name: text(150).optional().or(z.literal("")),

  company_name: text(150).optional().or(z.literal("")),

  email: z.email({ message: "Invalid email address" }),

  contact_number: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit contact number"),

  city: text(100).optional().or(z.literal("")),

  state: text(100).optional().or(z.literal("")),

  message: text(2000).optional().or(z.literal("")),

  items: z
    .array(pinItemSchema)
    .min(1, "Pin at least one item")
    .max(50, "A pinboard can hold up to 50 items"),
});

// Admin edit: contact fields + status. Pinned items stay as submitted.
export const pinboardInquiryUpdateSchema = pinboardInquirySchema
  .omit({ items: true })
  .extend({
    status: z.enum(["pending", "contacted", "closed"], {
      message: "Invalid status",
    }),
  });
