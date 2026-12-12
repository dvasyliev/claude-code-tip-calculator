import { z } from "zod";

const MAX_BILL = 100000;
const PRICE_PATTERN = /^\d*\.?\d{0,2}$/;

// A money amount while typing: up to 2 decimals, at most MAX_BILL.
const priceSchema = z
  .string()
  .regex(PRICE_PATTERN)
  .refine((v) => (parseFloat(v) || 0) <= MAX_BILL);

export const itemListSchema = z
  .array(
    z.object({
      name: z.string().max(40),
      price: priceSchema,
      sharedBy: z.array(z.number().int().min(1).max(50)).min(1),
    }),
  )
  .max(50);

export type ItemList = z.infer<typeof itemListSchema>;

// What each field accepts while typing; a keystroke that fails is dropped.
export const tipFormSchema = z.object({
  bill: priceSchema,
  tip: z
    .string()
    .regex(/^\d*$/)
    .refine((v) => (parseInt(v) || 0) <= 100),
  people: z
    .string()
    .regex(/^\d*$/)
    .refine((v) => (parseInt(v) || 0) <= 50),
  items: itemListSchema,
});

export type TipForm = z.infer<typeof tipFormSchema>;

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

// What each field becomes on blur: unparsable input falls back, then clamps.
export const billValueSchema = z.coerce
  .number<string>()
  .catch(0)
  .transform((n) => clamp(n, 0, MAX_BILL).toFixed(2));

export const tipValueSchema = z.coerce
  .number<string>()
  .catch(0)
  .transform((n) => String(clamp(Math.trunc(n), 0, 100)));

export const peopleValueSchema = z.coerce
  .number<string>()
  .catch(2)
  .transform((n) => String(clamp(Math.trunc(n), 2, 50)));
