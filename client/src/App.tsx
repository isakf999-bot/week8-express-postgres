import { useEffect, useState } from "react";
import axios from "axios";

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

const API = "http://localhost:3000";

function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [authors, setAuthors] = useState<Author[]>([]);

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

  return (
    <main>
      <h1>Library</h1>

      <h2>Books</h2>
      <p>{total} books in the library</p>
      <ul>
        {books.map((book) => (
          <li key={book.id}>
            {book.title} by {book.Author?.name} ({book.published_year})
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
