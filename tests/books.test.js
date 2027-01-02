import { describe, it, expect, vi, afterEach } from "vitest";
import request from "supertest";

vi.mock("../instrument.js", () => ({}));
vi.mock("../utils/reportError.js", () => ({ reportError: vi.fn() }));

process.env.PORT = "0";

const { default: sequelize } = await import("../sequelize.js");
vi.spyOn(sequelize, "authenticate").mockResolvedValue();

const { default: Book } = await import("../models/Book.js");
const { default: app } = await import("../index.js");

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /books", () => {
  it("returns all books", async () => {
    vi.spyOn(Book, "findAll").mockResolvedValue([{ id: 1, title: "Dune" }]);

    const res = await request(app).get("/books");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ total: 1, data: [{ id: 1, title: "Dune" }] });
  });

  it("returns 500 when the database fails", async () => {
    vi.spyOn(Book, "findAll").mockRejectedValue(new Error("db down"));

    const res = await request(app).get("/books");

    expect(res.status).toBe(500);
  });
});

describe("GET /books/:id", () => {
  it("returns 400 for an invalid id", async () => {
    const res = await request(app).get("/books/abc");

    expect(res.status).toBe(400);
  });

  it("returns 404 when the book does not exist", async () => {
    vi.spyOn(Book, "findByPk").mockResolvedValue(null);

    const res = await request(app).get("/books/999");

    expect(res.status).toBe(404);
  });
});

describe("POST /books", () => {
  it("creates a book", async () => {
    vi.spyOn(Book, "create").mockResolvedValue({ id: 2, title: "Emma" });

    const res = await request(app).post("/books").send({
      title: "Emma",
      genre: "romance",
      published_year: 1815,
      author_id: 1,
    });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Emma");
  });

  it("returns 400 without a title", async () => {
    const res = await request(app).post("/books").send({});

    expect(res.status).toBe(400);
  });
});

describe("PUT /books/:id", () => {
  const body = { title: "Emma", genre: "romance", published_year: 1815, author_id: 1 };

  it("updates the book", async () => {
    const update = vi.fn();
    vi.spyOn(Book, "findByPk").mockResolvedValue({ id: 1, update });

    const res = await request(app).put("/books/1").send(body);

    expect(res.status).toBe(200);
    expect(update).toHaveBeenCalledWith(body);
  });

  it("returns 400 when genre is missing", async () => {
    const res = await request(app).put("/books/1").send({ ...body, genre: undefined });

    expect(res.status).toBe(400);
  });

  it("returns 404 when the book does not exist", async () => {
    vi.spyOn(Book, "findByPk").mockResolvedValue(null);

    const res = await request(app).put("/books/999").send(body);

    expect(res.status).toBe(404);
  });
});
