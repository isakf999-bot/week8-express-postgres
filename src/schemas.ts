import { z } from "zod";

export const bookSchema = z.object({
  title: z.string({ error: "A book needs a title" }).min(1, "A book needs a title").max(100, "Title can be max 100 characters"),
  genre: z.string().max(50).optional(),
  published_year: z.number().int().min(1000).max(2100),
});

export const bookPatchSchema = bookSchema.partial().refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be sent",
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const bookQuerySchema = z.object({
  genre: z.string().optional(),
  sort: z.enum(["title", "genre", "published_year"]).optional(),
});

export type Book = z.infer<typeof bookSchema> & { id: number };
