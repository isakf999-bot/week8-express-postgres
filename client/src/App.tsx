import { useEffect, useState } from "react";
import axios from "axios";
import { z } from "zod";
import { bookFormSchema } from "./schemas";

type Author = {
  id: number;
  name: string;
};

type Book = {
  id: number;
  title: string;
  genre: string;
  published_year: number;
  author_id: number;
  Author?: { name: string };
};

type FieldErrors = {
  title?: string[];
  genre?: string[];
  published_year?: string[];
  author_id?: string[];
};

const API = "http://localhost:3000";

function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [authors, setAuthors] = useState<Author[]>([]);

  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [publishedYear, setPublishedYear] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState("");

  const fetchBooks = async () => {
    const response = await axios.get(`${API}/books`);
    setBooks(response.data.data);
    setTotal(response.data.total);
  };

  const fetchAuthors = async () => {
    const response = await axios.get(`${API}/authors`);
    setAuthors(response.data);
  };

  useEffect(() => {
    fetchBooks();
    fetchAuthors();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const result = bookFormSchema.safeParse({
      title,
      genre,
      published_year: publishedYear,
      author_id: authorId,
    });

    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors);
      return;
    }

    await axios.post(`${API}/books`, result.data);
    await fetchBooks();

    setErrors({});
    setTitle("");
    setGenre("");
    setPublishedYear("");
    setAuthorId("");
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure?")) return;

    try {
      await axios.delete(`${API}/books/${id}`);
      setBooks(books.filter((book) => book.id !== id));
      setTotal(total - 1);
      setMessage("");
    } catch {
      setMessage("Could not delete the book. Maybe it has a loan.");
    }
  };

  return (
    <main>
      <h1>Library</h1>

      <h2>Add a book</h2>
      <form onSubmit={handleSubmit}>
        <input
          placeholder="Title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        {errors.title && <p className="error">{errors.title[0]}</p>}

        <input
          placeholder="Genre"
          value={genre}
          onChange={(event) => setGenre(event.target.value)}
        />
        {errors.genre && <p className="error">{errors.genre[0]}</p>}

        <input
          type="number"
          placeholder="Published year"
          value={publishedYear}
          onChange={(event) => setPublishedYear(event.target.value)}
        />
        {errors.published_year && (
          <p className="error">{errors.published_year[0]}</p>
        )}

        <select
          value={authorId}
          onChange={(event) => setAuthorId(event.target.value)}
        >
          <option value="">Choose an author</option>
          {authors.map((author) => (
            <option key={author.id} value={author.id}>
              {author.name}
            </option>
          ))}
        </select>
        {errors.author_id && <p className="error">{errors.author_id[0]}</p>}

        <button type="submit">Add book</button>
      </form>

      <h2>Books</h2>
      <p>{total} books in the library</p>
      {message && <p className="error">{message}</p>}
      <ul>
        {books.map((book) => (
          <li key={book.id}>
            <span>
              {book.title} by {book.Author?.name} ({book.published_year})
            </span>
            <button onClick={() => handleDelete(book.id)}>Delete</button>
          </li>
        ))}
      </ul>

      <h2>Authors</h2>
      <ul>
        {authors.map((author) => (
          <li key={author.id}>{author.name}</li>
        ))}
      </ul>
    </main>
  );
}

export default App;
