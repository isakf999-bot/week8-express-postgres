# ANSWERS

## Skill 1 – Understand the ORM

**1. Sequelize is called a "translator". What does it translate, and from what into what?**

It translates between my JavaScript code and the database's SQL. When I call something
like `Book.findAll()` in JavaScript, Sequelize turns that into a SQL query the Postgres
database understands (`SELECT ... FROM books`). When the database answers with rows,
Sequelize translates those rows back into JavaScript objects (model instances) that I can
use in my code. So it goes both ways: JS method calls into SQL, and SQL result rows back
into JS objects.

**2. What does ORM stand for? What is the "object" and what is the "relational" part?**

ORM stands for Object-Relational Mapping. The "object" part is the JavaScript side: the
models and the objects/instances I work with in my code. The "relational" part is the
relational database: tables, rows and columns. The ORM maps between them, so a table
becomes a model and a row becomes an object.

**3. The SQL that `Book.findAll()` and `Book.findByPk(3)` run.**

`Book.findAll()`:

```sql
SELECT "id", "title", "genre", "published_year", "author_id"
FROM "books" AS "Book";
```

`Book.findByPk(3)`:

```sql
SELECT "id", "title", "genre", "published_year", "author_id"
FROM "books" AS "Book"
WHERE "Book"."id" = 3;
```

**4. In `new Sequelize(...)`, what does each of these do?**

- `host`: the address of the database server (for example `localhost`, or the container
  name `db` inside Docker).
- `port`: the port the database listens on (Postgres uses `5432`).
- `dialect`: which database I am talking to (`postgres` here), so Sequelize knows which
  SQL flavor and driver to use.
- `logging`: whether Sequelize prints the SQL it runs. `console.log` shows every query in
  the terminal, `false` turns it off.

**5. What does `sequelize.sync()` do? What about `sync({ force: true })`?**

`sequelize.sync()` looks at my models and creates the tables that don't exist yet. It does
not change tables that already exist. `sync({ force: true })` drops each table first and
then recreates it from the model, which deletes everything that was in those tables. You
should never run it on a database with real data, because it wipes all the data.

**6. Name one situation where writing plain SQL is better than using an ORM.**

For complex reports with many joins, grouping, subqueries or window functions, or when I
need to tune a query for performance. There the ORM can generate slow or awkward SQL, and
a hand-written query is clearer and faster. Sequelize lets you run raw SQL for exactly
these cases.

## Skill 4 – Junction table question

**Why does the loan date belong in the `loans` table, and not in `books` or `members`?**

The loan date describes one specific borrowing event, which is the connection between a
member and a book, not the book itself or the member itself. A book is borrowed many
times and a member borrows many books, so a single `loan_date` column on `books` or
`members` could not say which borrowing it refers to. The `loans` table is the junction
table that represents each member+book pairing, so the loan date (and the return date)
belong there, where they describe that one loan.
