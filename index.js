import "dotenv/config";
import express from "express";
import { connectDB } from "./db.js";
import { Book } from "./models/Book.js";
import { Author } from "./models/Author.js";

connectDB();

const app = express();
app.use(express.json());

app.get("/books", async (req, res) => {
  try {
    const { genre, sort } = req.query;
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const filter = {};
    if (genre) {
      filter.genre = genre;
    }

    const query = Book.find(filter).populate("author");
    if (sort) {
      query.sort(sort);
    }
    query.limit(limit).skip((page - 1) * limit);

    const data = await query;
    const total = await Book.countDocuments(filter);
    res.json({ page, limit, total, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/books/:id", async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate("author");
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }
    res.json(book);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(404).json({ error: "Book not found" });
    }
    res.status(500).json({ error: err.message });
  }
});

app.post("/books", async (req, res) => {
  try {
    const book = await new Book(req.body).save();
    res.status(201).json(book);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

app.put("/books/:id", async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }
    res.json(book);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    if (err.name === "CastError") {
      return res.status(404).json({ error: "Book not found" });
    }
    res.status(500).json({ error: err.message });
  }
});

app.delete("/books/:id", async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }
    res.json(book);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(404).json({ error: "Book not found" });
    }
    res.status(500).json({ error: err.message });
  }
});

app.post("/authors", async (req, res) => {
  try {
    const author = await new Author(req.body).save();
    res.status(201).json(author);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: err.message });
  }
});

app.get("/authors", async (req, res) => {
  try {
    const authors = await Author.find();
    res.json(authors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/authors/:id/books", async (req, res) => {
  try {
    const books = await Book.find({ author: req.params.id }).populate("author");
    res.json(books);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(404).json({ error: "Author not found" });
    }
    res.status(500).json({ error: err.message });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log("Server running on port " + port);
});
