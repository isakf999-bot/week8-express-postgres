import express from "express";
import sequelize from "./sequelize.js";
import Book from "./models/Book.js";
import Author from "./models/Author.js";
import Member from "./models/Member.js";
import Loan from "./models/Loan.js";

// One-to-many: an author has many books, a book belongs to one author
Author.hasMany(Book, { foreignKey: "author_id" });
Book.belongsTo(Author, { foreignKey: "author_id" });

// Many-to-many: members and books are connected through loans
Member.belongsToMany(Book, { through: Loan, foreignKey: "member_id", otherKey: "book_id" });
Book.belongsToMany(Member, { through: Loan, foreignKey: "book_id", otherKey: "member_id" });

const app = express();
app.use(express.json());

async function testDatabaseConnection() {
  try {
    await sequelize.authenticate();
    console.log("Database connection established successfully");
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
}

testDatabaseConnection();

app.get("/", (req, res) => {
  res.send("Welcome to the library!");
});

app.get("/books", async (req, res) => {
  try {
    const books = await Book.findAll({
      include: { model: Author, attributes: ["name"] },
    });
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/books/:id", async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/books", async (req, res) => {
  const { title, genre, published_year, author_id } = req.body;
  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }

  try {
    const book = await Book.create({ title, genre, published_year, author_id });
    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.put("/books/:id", async (req, res) => {
  const { title, genre, published_year, author_id } = req.body;
  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }

  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    book.title = title;
    book.genre = genre;
    book.published_year = published_year;
    book.author_id = author_id;
    await book.save();

    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.delete("/books/:id", async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    await book.destroy();
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/authors", async (req, res) => {
  try {
    const authors = await Author.findAll();
    res.json(authors);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/authors", async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }

  try {
    const author = await Author.create({ name });
    res.status(201).json(author);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/authors/:id/books", async (req, res) => {
  try {
    const author = await Author.findByPk(req.params.id, { include: Book });
    if (!author) {
      return res.status(404).json({ message: "Author not found" });
    }
    res.json(author);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/members", async (req, res) => {
  try {
    const members = await Member.findAll();
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/members", async (req, res) => {
  const { name, email } = req.body;
  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }

  try {
    const member = await Member.create({ name, email });
    res.status(201).json(member);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/loans", async (req, res) => {
  const { member_id, book_id } = req.body;
  if (!member_id || !book_id) {
    return res.status(400).json({ message: "member_id and book_id are required" });
  }

  try {
    const loan = await Loan.create({ member_id, book_id });
    res.status(201).json(loan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get("/members/:id/loans", async (req, res) => {
  try {
    const member = await Member.findByPk(req.params.id, { include: Book });
    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }
    res.json(member);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.listen(process.env.PORT, () => {
  console.log("Server running on port " + process.env.PORT);
});
