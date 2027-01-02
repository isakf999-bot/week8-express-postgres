import { z } from "zod";

export const bookFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  genre: z.string().trim().min(1, "Genre is required"),
  published_year: z.coerce
    .number()
    .int()
    .min(1, "Year is required")
    .max(new Date().getFullYear(), "Year can't be in the future"),
  author_id: z.coerce.number().int().positive("Choose an author"),
});
