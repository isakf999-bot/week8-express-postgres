# ANSWERS

## Exercise 1

**Why must `instrument.js` be imported before everything else?**

Sentry needs to start before any other code runs so it can hook into (instrument) Node,
Express and the other libraries as they are loaded. If it loaded later, those modules would
already have been imported and set up, and Sentry would not be able to wrap them to catch
their errors. Importing `instrument.js` on the very first line guarantees Sentry is ready
before anything else happens.

**Why do we keep the DSN in `.env` instead of in the code?**

The DSN points to our Sentry project and should not be hard-coded. Keeping it in `.env`
keeps it out of the source code and out of git, so it is not shared publicly, and it lets
each person or environment use its own value without changing the code.

## Exercise 2

**You didn't add any extra information to this error yourself. List everything Sentry
recorded anyway.**

Sentry still recorded the error message and type, the stack trace with the file and line
number where it was thrown, the request (URL and HTTP method), the Node.js version, the
operating system, the environment (development), a timestamp, and client/runtime details,
all without me adding anything.

## Exercise 3

**What happened when the handler was above the routes, and why?**

No new event arrived in Sentry. Express runs middleware in the order it is registered, from
top to bottom, and an error handler only catches errors from the routes and middleware
registered before it. With the handler above the routes, the throwing route runs after the
handler, so the error is never passed to it. Moving it back below all the routes fixed it.

## Exercise 4

**Why didn't the errors inside your try/catch reach `setupExpressErrorHandler` by themselves?**

Because the catch block handled the error itself and sent a response (`res.status(500)...`).
The error was never re-thrown or passed on with `next(error)`, so it never reached Express's
error-handling middleware. That is why we have to send it manually with
`Sentry.captureException`.

**Several requests failed for the same reason. Did Sentry show them as separate issues, or
group them? Why is that useful?**

Sentry grouped them into a single issue with an event count, because they share the same
error type and stack trace. This is useful because one real bug that is hit many times shows
up as one issue that says "seen X times", instead of flooding the dashboard with hundreds of
identical reports.

## Exercise 5

**Explain the difference between a breadcrumb and a tag in your own words. Give one example
of when each one would help your team.**

A breadcrumb is a small timestamped note about something that happened on the way to the
error; together the breadcrumbs tell the story of what led up to the crash. A tag is a
searchable label attached to the event, like `feature:books`, that you can filter and group
on. Example: the breadcrumb "Fetch book 999" tells us which request led to the crash, while
the tag `feature:books` lets us quickly find every error coming from the books part of the
app.

## Exercise 6

**You now send each error to Sentry. What does each tool give you that the other doesn't?**

Tests and Zod catch problems early: before the code runs, or at the door when input arrives,
on your own machine, for bugs you already thought of. Sentry catches problems later, from
real usage after deploy, and gives you runtime context you cannot get from a test (the stack
trace, the environment, the breadcrumbs, how often it happened). Tests prevent known bugs;
Sentry reveals the unknown ones that only show up in production.

## Exercise 7

**Why is it a problem if Sentry fills up with errors that aren't bugs?**

If Sentry fills up with non-bugs like bad user input, the real bugs drown in the noise. If
you get 200 alert emails a day you stop reading them, and then you miss the one alert that is
an actual serious bug. Keeping expected errors out keeps the signal high.

**Name one other kind of error that shouldn't go to Sentry, and one that always should.**

Shouldn't: a 404 for a resource that simply doesn't exist, or any validation error from bad
user input, those are expected. Should: an unexpected database failure, or a TypeError from
the code crashing (a 500), those are real bugs that need fixing.

## Exercise 8

**Why would a team want to see development and production errors separately?**

So that errors from developers testing on their own machines don't mix with errors from real
users. Separating them lets the team tell whether something is a real production problem
affecting users, which is urgent, or just someone experimenting locally, and prioritise
accordingly.

**What could go wrong if `/debug-sentry` were left open in production?**

It is a route that deliberately throws an error, so anyone could call it over and over to
spam errors and alert emails, waste the team's Sentry quota, and it exposes an error stack
trace to the public. That is both noise and a small security risk, so it should only exist
outside production.

## Exercise 9 – Incident report

This report is about the `GET /books/:id` route.

**What happened:** A user requested a book by id that did not exist (for example
`/books/999999`). Instead of a clean "not found" message they got a `500` response with
"Something went wrong". Calling the route with a non-numeric id like `/books/abc` also failed.

**How Sentry helped:** The Sentry issue showed the error message and the stack trace pointed
at the `/books/:id` route, and the breadcrumb "Fetch book 999999" showed exactly which id was
requested just before the crash. That told me the route assumed the book always existed and
broke when it didn't, and it told me which input triggered it.

**The fix:** I made the route return `404` with a clear "Book not found" message when the book
isn't there, and since a missing book is not a bug, I do not send that case to Sentry. I also
validate the id with `z.number().int().positive().parse(Number(req.params.id))`, so a
non-numeric id like `abc` now returns `400` instead of crashing. Only unexpected errors (like
a database failure) are reported to Sentry. Now an existing id returns `200`, a missing id
returns `404`, and `abc` returns `400`.

**Prevention:** This bug could have been caught earlier the same way we worked the last few
weeks: with a Zod check on the id at the start of the route (validating input at the door),
and with a small integration test for the "book does not exist" case that asserts a `404`.
TypeScript also warned that the value could be missing; paying attention to that warning while
writing the code would have caught it before it ever reached production.
