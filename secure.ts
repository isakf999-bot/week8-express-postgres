import { Request, Response } from "express";
import { z } from "zod";
import { pool } from "./db";

const categorySchema = z.object({
  category: z.enum(["Gifts", "Pets", "Accessories", "Lifestyle", "Corporate gifts"]),
  sort: z.enum(["name", "price"]).default("name"),
});

export async function getProducts(req: Request, res: Response) {
  const query = categorySchema.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ errors: z.flattenError(query.error) });
    return;
  }

  const { category, sort } = query.data;

  // category goes in as $1, so the database treats it as a value, never as SQL.
  // sort is a column name and cannot be a $1 value, so it is checked against the
  // enum above and only then written into the string.
  const result = await pool.query(
    `SELECT name, description FROM products WHERE category = $1 AND released = 1 ORDER BY ${sort}`,
    [category],
  );
  res.json(result.rows);
}

// Why $1 stops the attack:
//   With $1 the database gets the query and the value separately. Whatever the
//   user sends is only ever compared as text, so a payload like Gifts'-- is
//   searched for as the literal string Gifts'-- and matches no category.
//
// Why string concatenation does not stop it:
//   When the value is glued into the string, the user's quote ends our string
//   early and the rest of their input is parsed as SQL. That is how '-- hides
//   the AND released = 1 part.
//
// Why ORDER BY / column names need a whitelist instead:
//   $1 can only stand in for a value, not for a column or keyword. You cannot
//   write ORDER BY $1. So the sort column is validated against a fixed list
//   (the z.enum) and only an allowed name is ever placed in the query.
