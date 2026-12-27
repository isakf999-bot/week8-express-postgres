# QUERIES

The SQL below is what Sequelize printed in the terminal (with `logging: console.log`)
when I called the two routes. Under each one is the JOIN I would have written by hand.

## GET /authors/:id/books

**Sequelize generated:**

```sql
SELECT "Author"."id", "Author"."name",
       "Books"."id" AS "Books.id", "Books"."title" AS "Books.title",
       "Books"."genre" AS "Books.genre", "Books"."published_year" AS "Books.published_year",
       "Books"."author_id" AS "Books.author_id"
FROM "authors" AS "Author"
LEFT OUTER JOIN "books" AS "Books" ON "Author"."id" = "Books"."author_id"
WHERE "Author"."id" = '1';
```

**My own JOIN:**

```sql
SELECT a.id, a.name, b.id, b.title, b.genre, b.published_year, b.author_id
FROM authors a
LEFT JOIN books b ON b.author_id = a.id
WHERE a.id = 1;
```

## GET /members/:id/loans

**Sequelize generated:**

```sql
SELECT "Member"."id", "Member"."name", "Member"."email",
       "Books"."id" AS "Books.id", "Books"."title" AS "Books.title",
       "Books"."genre" AS "Books.genre", "Books"."published_year" AS "Books.published_year",
       "Books"."author_id" AS "Books.author_id",
       "Books->Loan"."id" AS "Books.Loan.id", "Books->Loan"."member_id" AS "Books.Loan.member_id",
       "Books->Loan"."book_id" AS "Books.Loan.book_id", "Books->Loan"."loan_date" AS "Books.Loan.loan_date",
       "Books->Loan"."returned_at" AS "Books.Loan.returned_at"
FROM "members" AS "Member"
LEFT OUTER JOIN ( "loans" AS "Books->Loan"
  INNER JOIN "books" AS "Books" ON "Books"."id" = "Books->Loan"."book_id")
  ON "Member"."id" = "Books->Loan"."member_id"
WHERE "Member"."id" = '1';
```

**My own JOIN:**

```sql
SELECT m.id, m.name, m.email,
       b.id, b.title, b.genre, b.published_year,
       l.loan_date, l.returned_at
FROM members m
JOIN loans l ON l.member_id = m.id
JOIN books b ON b.id = l.book_id
WHERE m.id = 1;
```

## Comparison

**Does Sequelize use INNER JOIN or LEFT OUTER JOIN for `include`? Why do I think it chose that?**

For `include` Sequelize uses a LEFT OUTER JOIN by default. I think it chose that so the
main row is still returned even when it has no related rows. An author with no books still
comes back (just with an empty `Books` array), instead of disappearing from the result the
way an INNER JOIN would drop them. For the many-to-many case it is a bit mixed: the whole
join onto the member is a LEFT OUTER JOIN, but inside it the junction table `loans` is
INNER JOINed to `books`, because a loan row only makes sense together with its book.

**What is different between its SQL and mine? (aliases and column names)**

- Sequelize quotes every identifier (`"Author"`, `"Books"`) and aliases each table with the
  model name, singular `"Author"` and plural `"Books"` from the association.
- It renames every selected column with a prefixed alias like `"Books.title"` and
  `"Books.Loan.loan_date"`, so it can rebuild the nested JavaScript objects afterwards. My
  version just selects the plain column names.
- For the many-to-many it writes a nested join: `LEFT OUTER JOIN ( loans INNER JOIN books )`
  and names the through table `"Books->Loan"`. My version joins the three tables one after
  another with short aliases (`m`, `l`, `b`).
- The result is the same data; Sequelize's SQL is just longer and more explicit because it
  has to map the rows back into objects.
