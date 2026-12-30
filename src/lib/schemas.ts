import { z } from "zod";

export const indianPhoneRegex = /^[6-9][0-9]{9}$/;
export const indianPincodeRegex = /^[1-9][0-9]{5}$/;

export function normalizeIndianPhone(value: string): string {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name.").max(120),
  customerPhone: z
    .string()
    .transform(normalizeIndianPhone)
    .refine((v) => indianPhoneRegex.test(v), "Enter a valid 10-digit Indian mobile number."),
  customerEmail: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "Enter a valid email address."),
  businessName: z.string().trim().max(120).optional(),
  deliveryAddress: z.string().trim().min(10, "Enter a complete delivery address.").max(500),
  pincode: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => indianPincodeRegex.test(v), "Enter a valid 6-digit Indian PIN code."),
  deliveryZoneCode: z.string().min(1),
  paymentMethod: z.enum(["cod", "direct_pickup", "bank_transfer"]),
  notes: z.string().trim().max(300).optional(),
  consentMarketing: z.boolean().optional(),
  company: z.string().optional() // honeypot
});

export type CheckoutFormValues = z.input<typeof checkoutSchema>;

export const enquirySchema = z.object({
  inquiryType: z.enum(["general", "wholesale", "sample", "callback"]),
  name: z.string().trim().min(2, "Please enter your name.").max(120),
  phone: z
    .string()
    .transform(normalizeIndianPhone)
    .refine((v) => indianPhoneRegex.test(v), "Enter a valid 10-digit Indian mobile number."),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "Enter a valid email address."),
  businessType: z.string().trim().max(80).optional(),
  locationCity: z.string().trim().max(100).optional(),
  requiredQtyKg: z.string().trim().optional(),
  message: z.string().trim().min(10, "Please share at least 10 characters.").max(1500),
  company: z.string().optional()
});

export type EnquiryFormValues = z.input<typeof enquirySchema>;

export const newsletterSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  consent: z.literal(true, {
    errorMap: () => ({ message: "Consent is required to receive seasonal updates." })
  }),
  company: z.string().optional()
});

export type NewsletterFormValues = z.input<typeof newsletterSchema>;

export const trackOrderSchema = z.object({
  orderRef: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^JTZ-[0-9]{8}-[A-Z0-9]{4,6}$/, "Format: JTZ-YYYYMMDD-XXXXX"),
  phone: z
    .string()
    .transform(normalizeIndianPhone)
    .refine((v) => indianPhoneRegex.test(v), "Enter the 10-digit mobile number used for the order.")
});

export type TrackOrderFormValues = z.input<typeof trackOrderSchema>;

export const adminLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required.")
});

export const adminExpenseSchema = z.object({
  expense_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Select a valid date."),
  channel: z.string().trim().min(2, "Channel is required.").max(60),
  campaign_name: z.string().trim().max(120).optional(),
  amount_inr: z.coerce.number().min(0, "Amount must be 0 or greater.").max(1000000),
  leads_count: z.coerce.number().int().min(0).max(100000).default(0),
  notes: z.string().trim().max(300).optional()
});

export const adminBlogSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(3, "Slug is required.")
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only."),
  lang: z.enum(["en", "ta"]),
  category: z.string().trim().min(2).max(60),
  is_published: z.boolean(),
  title: z.string().trim().min(4, "Title is required.").max(180),
  excerpt: z.string().trim().min(10, "Excerpt is required.").max(400),
  meta_description: z.string().trim().max(300).optional(),
  content_markdown: z.string().trim().min(20, "Article content must be at least 20 characters.").max(30000)
});
