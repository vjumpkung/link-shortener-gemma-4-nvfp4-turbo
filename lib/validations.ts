import { z } from "zod";

export const createLinkSchema = z.object({
  url: z
    .string()
    .min(1, "URL is required")
    .url("Please enter a valid URL (include https://)"),
  slug: z
    .string()
    .regex(/^[a-zA-Z0-9-_]{3,20}$/, "Slug must be 3–20 chars: letters, numbers, - or _")
    .optional()
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
