import { z } from "zod";

import { LOCATION_PRECISIONS } from "./place-name";

const codePointLength = (value: string) => Array.from(value).length;

const isCalendarDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const nameSchema = z
  .string()
  .superRefine((value, context) => {
    const length = codePointLength(value.trim());

    if (length < 1) {
      context.addIssue({ code: "custom", message: "Name is required." });
    }

    if (length > 80) {
      context.addIssue({
        code: "custom",
        message: "Name must be 80 characters or fewer.",
      });
    }
  })
  .transform((value) => value.trim());

const storySchema = z
  .string()
  .superRefine((value, context) => {
    if (codePointLength(value) > 2_000) {
      context.addIssue({
        code: "custom",
        message: "Story must be 2,000 characters or fewer.",
      });
    }
  })
  .transform((value) => (value.length === 0 ? undefined : value))
  .optional();

const memoryDateSchema = z
  .string()
  .refine(isCalendarDate, "Memory date must be a real date in YYYY-MM-DD format.")
  .transform((value) => new Date(`${value}T00:00:00.000Z`))
  .optional();

export const createPlaceNameSchema = z.object({
  name: nameSchema,
  story: storySchema,
  memoryDate: memoryDateSchema,
  displayLatitude: z.number().finite().min(-90).max(90),
  displayLongitude: z.number().finite().min(-180).max(180),
  locationPrecision: z.enum(LOCATION_PRECISIONS),
}).strict();

export type ValidatedCreatePlaceNameInput = z.output<
  typeof createPlaceNameSchema
>;
