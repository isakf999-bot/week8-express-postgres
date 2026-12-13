# SQL Injection Homework

Labs done on PortSwigger Web Security Academy (their own sandbox). For each lab:
the payload, the query I think it produced, and one line on why it worked.

Run each lab yourself in the browser and keep the green "solved" banner as proof.
The notes below are so you know what to look for.

---

## 1. Retrieve hidden data

- **Payload** (in the category filter): `' OR 1=1--`
- **Query it produced:**
  ```sql
  SELECT * FROM products WHERE category = '' OR 1=1--' AND released = 1
  ```
- **Why it worked:** `OR 1=1` is always true so every row matches, and the `--`
  comments out the `AND released = 1` check, so unreleased products show up too.

## 2. Login bypass

- **Payload:** username `administrator'--`, password left blank
- **Query it produced:**
  ```sql
  SELECT * FROM users WHERE username = 'administrator'--' AND password = ''
  ```
- **Why it worked:** the `--` comments out the password check, so the database
  only checks the username and logs you in as administrator.

## 3. UNION: retrieve data from other tables

- **Payload:** `' UNION SELECT username, password FROM users--`
- **Query it produced:**
  ```sql
  SELECT ... FROM products WHERE category = '' UNION SELECT username, password FROM users--'
  ```
- **Why it worked:** the UNION glues a second result set onto the first. This
  table has two text columns, so the usernames and passwords fit and are shown.
  Then log in as administrator with the password you read out.

---

## 4. Determine the number of columns

- **Payload:** `' ORDER BY 1--`, then `2`, then `3`, until it errors
- **Why it worked:** `ORDER BY 3` works but `ORDER BY 4` errors, which means
  there are 3 columns. You can't order by a column that isn't there.

## 5. Find a column containing text

- **Payload:** swap one column at a time for text, e.g. `' UNION SELECT 'a',NULL,NULL--`
- **Why it worked:** a UNION needs matching types in each column. If `'a'` lands
  where a number is expected the query errors; the position where `'a'` is
  accepted is the text column you can print strings in.

## 6. Retrieve multiple values in a single column

- **Payload:** `' UNION SELECT NULL, username || '~' || password FROM users--`
- **Why it worked:** only one column takes text, so you join username and
  password into one string with a `~` separator and read both from that column.

---

## 7. Examine the database (optional)

Not done (optional).

## 8. Blind SQL injection: conditional responses (optional)

Not done (optional).

---

## 9. Now defend it (most important)

See `vulnerable.ts` (the broken endpoint) and `secure.ts` (the fix).

The fix does three things:

1. **Parameterized query (`$1`).** The category is passed as a value, so the
   database never parses it as SQL. A payload like `Gifts'--` is searched for as
   the literal text `Gifts'--` and matches nothing.
2. **Zod schema on `req.query`.** `z.enum([...])` only lets known categories
   through; anything else gets a 400 before it reaches the database.
3. **Whitelist for the sort column.** `$1` can only replace a value, not a column
   name or keyword, so you can't write `ORDER BY $1`. The sort column is checked
   against a fixed `z.enum` list and only an allowed name is put in the query.

**Why `$1` stops the attack but concatenation doesn't:** with `$1` the query and
the value travel separately and the value is only ever compared as text. With
concatenation the user's quote ends the string early and the rest of their input
is run as SQL.

**Bonus:** sending `Gifts'--` to `secure.ts` returns a 400 (not an allowed
category), and even a valid category is only matched as text, so the Lab 1
payload does nothing.
