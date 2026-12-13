import express, { Request, Response } from "express";
import { z } from "zod";
import { pool } from "./db";
import { env } from "./env";
import { Book, bookPatchSchema, bookQuerySchema, bookSchema, idParamSchema } from "./schemas";

const app = express();
app.use(express.json());

function getErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "Unknown error";
}

app.get("/", (req: Request, res: Response) => {
  res.send("Welcome to the library!");
});

app.get("/books", async (req: Request, res: Response) => {
  const query = bookQuerySchema.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ errors: z.flattenError(query.error) });
    return;
  }

  const { genre, sort } = query.data;
  const values: string[] = [];
  let sql = "SELECT * FROM books";

  if (genre) {
    values.push(genre);
    sql += " WHERE genre = $1";
  }
  sql += ` ORDER BY ${sort ?? "id"}`;

  try {
    const result = await pool.query<Book>(sql, values);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: getErrorMessage(err) });
  }
});

app.get("/books/:id", async (req: Request, res: Response) => {
  const params = idParamSchema.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ errors: z.flattenError(params.error) });
    return;
  }

  try {
    const result = await pool.query<Book>("SELECT * FROM books WHERE id = $1", [params.data.id]);
    if (result.rows.length === 0) {
      res.status(404).json({ message: "Book not found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: getErrorMessage(err) });
  }
});

app.post("/books", async (req: Request, res: Response) => {
  const body = bookSchema.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ errors: z.flattenError(body.error) });
    return;
  }

  const { title, genre, published_year } = body.data;

  try {
    const result = await pool.query<Book>(
      "INSERT INTO books (title, genre, published_year) VALUES ($1, $2, $3) RETURNING *",
      [title, genre ?? null, published_year],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: getErrorMessage(err) });
  }
});

app.put("/books/:id", async (req: Request, res: Response) => {
  const params = idParamSchema.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ errors: z.flattenError(params.error) });
    return;
  }

  const body = bookSchema.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ errors: z.flattenError(body.error) });
    return;
  }

  const { title, genre, published_year } = body.data;

  try {
    const result = await pool.query<Book>(
      "UPDATE books SET title = $1, genre = $2, published_year = $3 WHERE id = $4 RETURNING *",
      [title, genre ?? null, published_year, params.data.id],
    );
    if (result.rows.length === 0) {
      res.status(404).json({ message: "Book not found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: getErrorMessage(err) });
  }
});

app.patch("/books/:id", async (req: Request, res: Response) => {
  const params = idParamSchema.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ errors: z.flattenError(params.error) });
    return;
  }

  const body = bookPatchSchema.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ errors: z.flattenError(body.error) });
    return;
  }

  const { title, genre, published_year } = body.data;

  try {
    const result = await pool.query<Book>(
      `UPDATE books
       SET title = COALESCE($1, title),
           genre = COALESCE($2, genre),
           published_year = COALESCE($3, published_year)
       WHERE id = $4
       RETURNING *`,
      [title ?? null, genre ?? null, published_year ?? null, params.data.id],
    );
    if (result.rows.length === 0) {
      res.status(404).json({ message: "Book not found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: getErrorMessage(err) });
  }
});

app.delete("/books/:id", async (req: Request, res: Response) => {
  const params = idParamSchema.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ errors: z.flattenError(params.error) });
    return;
  }

  try {
    const result = await pool.query<Book>("DELETE FROM books WHERE id = $1 RETURNING *", [params.data.id]);
    if (result.rows.length === 0) {
      res.status(404).json({ message: "Book not found" });
      return;
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: getErrorMessage(err) });
  }
});

app.listen(env.PORT, () => {
  console.log("Server running on port " + env.PORT);
});
