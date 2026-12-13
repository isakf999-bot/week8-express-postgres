import { Request, Response } from "express";
import { pool } from "./db";

// This is the BROKEN version. It is here to show the problem, do not use it.
// The category from the URL is pasted straight into the SQL string, so a user
// can close the string and write their own SQL.
export async function getProducts(req: Request, res: Response) {
  const result = await pool.query(
    `SELECT name, description FROM products WHERE category = '${req.query.category}' AND released = 1`,
  );
  res.json(result.rows);
}
