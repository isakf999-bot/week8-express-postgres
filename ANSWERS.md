# ANSWERS

## Exercise 1 – Question (TypeScript types vs Zod checks)

After I added `"vegetarian"` to `PizzaTypeSchema` but not to the `menu`, the test was still
red. The schema that stopped it is `PizzaSchema`. `createPizza` looks up `menu["vegetarian"]`,
which is `undefined`, and then calls `PizzaSchema.parse({ type: "vegetarian", price: undefined })`.
`PizzaSchema`'s `price` is `z.number().positive()`, so `undefined` is rejected and it throws.

The red line under `menu[pizzaType]` is a TypeScript error: the `menu` object's type does not
have `"vegetarian"` as a key. But TypeScript errors are only compile-time warnings in the
editor; the types are erased when the code runs, so Vitest still executes the JavaScript. This
shows that TypeScript types are checked while you write the code, while Zod checks run for real
at runtime and actually throw. Only Zod protects you against bad values at runtime.

## Exercise 1 – Question (which file for orderPizza)

`orderPizza("vegetarian")` belongs in `pizzashop.integration.test.ts`. `orderPizza` combines
several functions (`createPizza`, `sendOrder` and `chargeCustomer`), so testing it checks that
those functions work together. That is an integration test, not a unit test.

## Exercise 2 – Question (the bug found by the test)

The bug was a typo in the error message: the code threw `"Cannot charge the cutomer without a
valid order ID!"` (missing the "s" in "customer"), while the test expected the correctly spelled
message. The function still "worked" in the sense that it threw, so nothing crashed, but the
message was wrong. This shows that testing the exact error message catches mistakes that a
looser test would miss. If other code or a user relied on that message, the typo would be a real
problem, and only a test that checks the exact text finds it.

## Exercise 3 – Question (toEqual vs toBe)

`toBe` checks that two values are the *same* value, and for objects that means the exact same
object in memory (the same reference). Two separate objects with identical contents are not the
same reference, so `toBe` would fail. `toEqual` compares the *contents* of the objects (deep
equality), which is what I want when I check that a parsed object matches an expected object.

## Exercise 5 – Question (the random-number test)

Yes, it could pass by luck. A single random value might land between 1000 and 9999 even if the
code were slightly wrong. To make the test more trustworthy I could run `checkOutBook` many
times in a loop (for example 1000 times) and assert that every result is in range, and/or mock
`Math.random` to return controlled values like 0 and 0.9999 so I can check the exact boundaries
(1000 and 9999).

## Exercise 6 – Question (errors travelling through a chain)

In the `"foundation"` test the error is thrown by `checkOutBook`, but I only called `borrowBook`.
This shows that an error thrown deep in a chain of functions travels up the call stack on its own:
`checkOutBook` throws, `borrowBook` does not catch it, so the error reaches whoever called
`borrowBook`. Errors propagate upwards automatically unless something catches them, which is why
an integration test on `borrowBook` can reveal a failure that actually happens inside
`checkOutBook`.

## Exercise 8 – Question (refactor with a return type)

Once `findLoan` has the return type `(loanId: unknown): Loan`, putting the bug back (returning
`{ id: loan.loanId, ... }` instead of `{ loanId: loan.loanId, ... }`) makes the editor show a
TypeScript error straight away, because the returned object no longer matches the `Loan` type.
So the order the tools would catch the bug is: TypeScript first (while writing the code, before
running anything), then Zod (at runtime, when `LoanSchema.parse` fails), and then the tests.
TypeScript would catch it first.

## Exercise 8 – Question (why the unit tests missed it)

Every unit test passed because each function got its input directly from the test. The
`markReturned` unit test was handed a correct object with a `loanId`, so it worked. The bug was
that `findLoan` returned `id` instead of `loanId`, and that only matters when `findLoan`'s output
is passed into `markReturned`, which is exactly what `returnBook` does. The unit tests never
connected the two functions, so they never saw the mismatch. Only the integration test, which
runs the real chain `returnBook` -> `findLoan` -> `markReturned`, exposed it.
