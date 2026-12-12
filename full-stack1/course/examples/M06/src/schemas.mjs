import { z } from "zod";
import { AppError } from "./errors.mjs";

const integerText = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .pipe(z.number().int().min(0).max(Number.MAX_SAFE_INTEGER));
export const taskIdSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().positive().max(Number.MAX_SAFE_INTEGER));
export const createTaskSchema = z.strictObject({
  title: z.string().trim().min(1).max(80),
});
export const listQuerySchema = z.strictObject({
  q: z.string().trim().max(80).default(""),
  done: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  sort: z.enum(["id", "-id"]).default("id"),
  offset: integerText.default(0),
  limit: integerText.pipe(z.number().min(1).max(50)).default(20),
});

export function parseInput(schema, value) {
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    throw new AppError(400, "INVALID_INPUT", "Хүсэлтийн өгөгдөл буруу байна.");
  }
  return parsed.data;
}
