import "./instrument.js";
import express from "express";
import cors from "cors";
import * as Sentry from "@sentry/node";
import { z, ZodError } from "zod";
import sequelize from "./sequelize.js";
import Book from "./models/Book.js";
import Author from "./models/Author.js";
import Member from "./models/Member.js";
import Loan from "./models/Loan.js";
import { reportError } from "./utils/reportError.js";

// One-to-many: an author has many books, a book belongs to one author
Author.hasMany(Book, { foreignKey: "author_id" });
Book.belongsTo(Author, { foreignKey: "author_id" });

// Many-to-many: members and books are connected through loans
Member.belongsToMany(Book, { through: Loan, foreignKey: "member_id", otherKey: "book_id" });
Book.belongsToMany(Member, { through: Loan, foreignKey: "book_id", otherKey: "member_id" });

const bookSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  genre: z.string().trim().min(1, "Genre is required"),
  published_year: z
    .number()
    .int()
    .min(1, "Year is required")
    .max(new Date().getFullYear(), "Year can't be in the future"),
  author_id: z.number().int().positive("Choose an author"),
});

const idSchema = z.number().int().positive();

const app = express();
app.use(express.json());
app.use(cors({ origin: "http://localhost:5173" }));

async function testDatabaseConnection() {
  try {
    await sequelize.authenticate();
    console.log("Database connection established successfully");
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
}

await testDatabaseConnection();

app.get("/", (req, res) => {
  res.send("Welcome to the library!");
});

// Test route for Sentry, only in development
if (process.env.NODE_ENV !== "production") {
  app.get("/debug-sentry", (req, res) => {
    throw new Error("My first Sentry error!");
  });
}

app.get("/books", async (req, res) => {
  Sentry.addBreadcrumb({ message: "Fetch books route", level: "info" });
  try {
    const books = await Book.findAll({
      include: { model: Author, attributes: ["name"] },
      order: [["id", "ASC"]],
    });
    res.json({ total: books.length, data: books });
  } catch (error) {
    reportError(error, "books");
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.get("/books/:id", async (req, res) => {
  Sentry.addBreadcrumb({ message: `Fetch book ${req.params.id}`, level: "info" });
  try {
    const id = idSchema.parse(Number(req.params.id));
    const book = await Book.findByPk(id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.json(book);
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({ message: "Invalid book id" });
    }
    reportError(error, "books");
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.post("/books", async (req, res) => {
  Sentry.addBreadcrumb({ message: "Create book route", level: "info" });
  try {
    const data = bookSchema.parse(req.body);
    const book = await Book.create(data);
    res.status(201).json(book);
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({ message: "Invalid book data", details: error.issues });
    }
    reportError(error, "books");
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.put("/books/:id", async (req, res) => {
  Sentry.addBreadcrumb({ message: `Update book ${req.params.id}`, level: "info" });

  const id = idSchema.safeParse(Number(req.params.id));
  if (!id.success) {
    return res.status(400).json({ message: "Invalid book id" });
  }

  const body = bookSchema.safeParse(req.body);
  if (!body.success) {
    return res.status(400).json({ message: "Invalid book data", details: body.error.issues });
  }

  try {
    const book = await Book.findByPk(id.data);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    await book.update(body.data);
    res.json(book);
  } catch (error) {
    reportError(error, "books");
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.delete("/books/:id", async (req, res) => {
  Sentry.addBreadcrumb({ message: `Delete book ${req.params.id}`, level: "info" });
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    await book.destroy();
    res.json(book);
  } catch (error) {
    reportError(error, "books");
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.get("/authors", async (req, res) => {
  Sentry.addBreadcrumb({ message: "Fetch authors route", level: "info" });
  try {
    const authors = await Author.findAll();
    res.json(authors);
  } catch (error) {
    reportError(error, "authors");
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.post("/authors", async (req, res) => {
  Sentry.addBreadcrumb({ message: "Create author route", level: "info" });
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }

  try {
    const author = await Author.create({ name });
    res.status(201).json(author);
  } catch (error) {
    reportError(error, "authors");
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.get("/authors/:id/books", async (req, res) => {
  Sentry.addBreadcrumb({ message: `Fetch books for author ${req.params.id}`, level: "info" });
  try {
    const author = await Author.findByPk(req.params.id, { include: Book });
    if (!author) {
      return res.status(404).json({ message: "Author not found" });
    }
    res.json(author);
  } catch (error) {
    reportError(error, "authors");
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.get("/members", async (req, res) => {
  Sentry.addBreadcrumb({ message: "Fetch members route", level: "info" });
  try {
    const members = await Member.findAll();
    res.json(members);
  } catch (error) {
    reportError(error, "members");
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.post("/members", async (req, res) => {
  Sentry.addBreadcrumb({ message: "Create member route", level: "info" });
  const { name, email } = req.body;
  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }

  try {
    const member = await Member.create({ name, email });
    res.status(201).json(member);
  } catch (error) {
    reportError(error, "members");
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.post("/loans", async (req, res) => {
  Sentry.addBreadcrumb({ message: "Create loan route", level: "info" });
  const { member_id, book_id } = req.body;
  if (!member_id || !book_id) {
    return res.status(400).json({ message: "member_id and book_id are required" });
  }

  try {
    const loan = await Loan.create({ member_id, book_id });
    res.status(201).json(loan);
  } catch (error) {
    reportError(error, "loans");
    res.status(500).json({ message: "Something went wrong" });
  }
});

app.get("/members/:id/loans", async (req, res) => {
  Sentry.addBreadcrumb({ message: `Fetch loans for member ${req.params.id}`, level: "info" });
  try {
    const member = await Member.findByPk(req.params.id, { include: Book });
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }
    res.json(member);
  } catch (error) {
    reportError(error, "members");
    res.status(500).json({ message: "Something went wrong" });
  }
});

// The Sentry error handler must come after all routes
Sentry.setupExpressErrorHandler(app);

app.listen(process.env.PORT, () => {
  console.log("Server running on port " + process.env.PORT);
});

export default app;
