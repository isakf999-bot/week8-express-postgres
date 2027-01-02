# Week 13 – React frontend

My API is in JavaScript, so `bookSchema` is in `index.js` and I did not need `@types/cors`. `GET /books` only sent a list before, so I changed it to `{ total, data }`. It also had a `PUT` route already, but that one did not check all the fields.

## Exercise 1

**Why are there two `package.json` files? What would go wrong if you installed React in the API's?**

They are two different programs. The API runs in Node and the client runs in the browser, so they need different packages. If React was in the API's `package.json` the client would not have it in its own list, and the API would get packages it never uses.

**What does Vite do while you run `npm run dev`? What happens when you change a text?**

It starts a local server for the page and turns my TypeScript and JSX into code the browser understands. When I changed the heading and saved, the page updated without a reload.

## Exercise 2

**What is CORS, and why did the browser block the request? Why did it work in Postman?**

CORS is a rule in the browser. A page is not allowed to read answers from another address unless that server says it is okay. My page is on port 5173 and my API on port 3000, and different ports count as different origins. Postman and Insomnia are not browsers, so they don't have that rule.

**Why write `origin: "http://localhost:5173"` and not allow every origin? What changes when it is put online?**

Then only my own page can read the answers in the browser, and not any website. When the frontend is online I have to change it to the real address of the page.

## Exercise 3

**Why does React need a key? Why is `book.id` better than the index?**

React uses the key to know which item is which when the list changes. The index changes when I delete a book, because all the books after it move up one step. Then React can mix them up. The id always belongs to the same book.

**What do `useState` and `useEffect` do here? What happens without `[]`?**

`useState` saves the books, and when they change the page is drawn again. `useEffect` gets the books when the page opens. Without `[]` it would run after every render. It gets books, that updates the state, the page renders and it gets the books again, in a loop that never stops.

## Exercise 4

**What does `event.preventDefault()` do? What happens if you remove it?**

It stops the browser from sending the form the old way, which reloads the page. Without it the page reloads when you click Add book, a `?` is added to the address and the error messages disappear before you can read them.

**Why does the dropdown use the author's id and not the name?**

The database connects a book to an author with the id, and two authors can have the same name. If the user typed the id by hand they could write a number that doesn't exist, or pick the wrong author.

**What could go wrong when the rules are in two places? How could you keep them in one place?**

If the API gets stricter and the client doesn't, the form says it is okay but the API answers 400. The other way around, the form stops books that the API would accept. I could put the schema in a shared folder that both of them import from.

## Exercise 5

**Explain `books.filter((book) => book.id !== id)`.**

It goes through the books one by one and keeps every book that does not have the id I deleted. The result is a new array. React checks if it got a new array to know if something changed, so if I changed the old one the page might not update.

**What happened when you deleted a book with a loan? What should the user see?**

I tried to delete The Hobbit and it was still there. The loan points to the book, so the database refuses to remove it. The API answers 500 and sends the error to Sentry. The user should see that it didn't work and why, so I show "Could not delete the book. Maybe it has a loan."

## Exercise 6

In Insomnia I got 200 with a correct body, 400 without genre and 404 for a book that doesn't exist.

**What's the difference between PUT and PATCH? What happens if the client forgets `genre`?**

PUT replaces the whole book, so all fields have to be there. Without genre my API answers 400. PATCH only changes the fields you send, so genre would just stay the same.

**Why does the edit form fit PUT better? Which button would fit PATCH?**

The form always has all the fields, so it sends the whole book. PATCH would fit a button that only changes one thing, like "mark as favourite".

# Week 11 – SonarQube

## Exercise 1

**What does `docker ps` show you? Which columns tell you that SonarQube is running, and on which port?**

It shows the containers that are running right now. STATUS says "Up" and for how long, and PORTS shows that port 9000 on my computer goes to port 9000 in the container.

**Why run SonarQube in Docker instead of installing it directly on your computer?**

I don't have to install Java or set anything up. It works the same on every computer and is easy to remove. The data is still saved in the volume.

## Exercise 2

**Did your project pass or fail the quality gate? How many issues did SonarQube find?**

It passed, with 1 issue.

## Exercise 3

My own code only had one issue, so two of these are from the bad code I added in exercise 8.

**1. Promises should not be left unhandled, `index.js` line 39**

- What is wrong: I called the async function `testDatabaseConnection()` without waiting for it.
- Compliant code: `await testDatabaseConnection();`
- Do I agree: Mostly. The function has its own try/catch so nothing crashed, but with `await` the order is clear.

**2. Value assigned but never read, `utils/lateFee.js` line 4**

- What is wrong: `maxFee` gets a value but nothing uses it.
- Compliant code: remove the line.
- Do I agree: Yes. Someone could think that the max fee is 500 when it is really 300.

**3. Nested ternary, `utils/lateFee.js` line 6**

- What is wrong: one ternary inside another is hard to read.
- Compliant code: two `if` lines and a `return`.
- Do I agree: Yes, I had to read the line several times to understand it.

**Explain each of the three groups your SonarQube uses, with an example.**

- Security: code that can be attacked or leaks something, like a password in the code.
- Reliability: code that can behave wrong when it runs, like my promise without `await`.
- Maintainability: code that works but is hard to read or change, like the nested ternary.

**What do SonarQube, your tests and Sentry each find that the others can't?**

SonarQube finds messy or risky code without running it. Tests find out if the code gives the wrong result. Sentry finds errors that happen when the app is really used.

## Exercise 4

**What could someone do with your SonarQube token if they found it on GitHub? What about a database password or a Sentry DSN?**

With the token they could send scans to my project if they can reach my server. Mine only runs on localhost, but on a shared server it would be a real problem. A database password is the worst one, because they could read, change or delete the data. With a Sentry DSN they can send fake errors and use up my quota, but not read anything.

**Why is it better to put settings in `sonar-project.properties` than in a long command?**

Everyone in the project gets the same settings, they are saved in git, and I don't have to remember a long command.

## Exercise 5

**What changed in the numbers, and why? Why is it a problem when a tool reports issues in code you didn't write?**

The exclusions did not change the numbers for me. `node_modules` is in `.gitignore`, and the scanner skips ignored files, so it was never counted. If it had been, I would get lots of issues I can't fix, and my own would be hard to find.

## Exercise 6

| Rule | File | What I changed | Tests still green? |
| --- | --- | --- | --- |
| Promises should not be left unhandled | index.js | Added `await` | I had no tests in this branch yet |
| Value assigned but never read | utils/lateFee.js | Removed `maxFee` | Yes |
| Unused variables should be removed | utils/lateFee.js | Same line as above | Yes |
| Ternary operators should not be nested | utils/lateFee.js | Used `if` instead | Yes |

**Why run your tests after every fix, even when the change looks small?**

A small change can still break something. If I test after every fix I know which change did it.

**Choose one of your fixes. Is the code easier to read now?**

Yes, the nested ternary. Now there is one rule per line, so you can see directly that the fee is 0, 300 or 10 per day.

## Exercise 7

**Is the coverage percentage in SonarQube the same as in Vitest? If not, why?**

No. SonarQube shows 39.0% and Vitest shows 41.7% for lines. SonarQube counts lines and conditions together, Vitest shows them separately. SonarQube also counts `instrument.js`, which is not in my Vitest report.

The file with low coverage was `reportError.js`. It had 0%, and I wrote a test for it. Total coverage went from 34.5% to 36.2%.

**Why does the script use `&&`? What happens if a test fails?**

With `&&` the second command only runs if the first one worked. If a test fails there is no scan.

## Exercise 8

The gate failed on one condition: 3 new issues when 0 are allowed. Coverage on new code was 11.1% and should be 80%, but SonarQube ignored it because there were so few new lines.

SonarQube did not report the hard-coded password. I removed it anyway.

At first the gate passed even with the bad code. My SonarQube used the profile "Sonar way core", which has fewer rules. I changed it to "Sonar way comprehensive" and then the issues showed up.

**Why does the quality gate focus on new code?**

In an old project with thousands of issues nobody has time to fix everything, so the gate would always be red. If only new code counts, the project gets better over time.

**In a team, what could you use a failing quality gate for?**

To stop a pull request from being merged until the problems are fixed.

## Exercise 9

There were no security hotspots to review.

I marked the TODO comment in `utils/lateFee.js` as Accept. It is only a reminder and the code works without it.

### Quality report

| | First scan | Final scan |
| --- | --- | --- |
| Quality gate | Passed | Passed |
| Lines of code | 345 | 361 |
| Issues | 1 | 0 open, 1 accepted |
| Security hotspots to review | 0 | 0 |
| Coverage | 0.0% | 39.0% |

**What changed the most, and what caused it?**

Coverage, from 0% to 39%, because this branch had no tests before. The scans are not completely the same, since I changed to a profile with more rules.

**Which fix are you proudest of, and why?**

The nested ternary, because the code got a lot easier to read.

**What's left, and would you fix it next, or leave it?**

Most of `index.js` has no tests. I would do that next and start with the loans routes.

**What could go wrong if a team marks issues as Accept or False positive too often?**

The gate is green but the problems are still there. After a while nobody trusts it, and a real bug can be hidden.

**If you could only keep two of tests, Zod, Sentry and SonarQube, which would you choose, and why?**

Tests and Sentry. Tests show me that the code works before I release it, and Sentry tells me what breaks after that.
