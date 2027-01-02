# ANSWERS

## Exercise 1

| # | Answer | Why |
| --- | --- | --- |
| 1 | Automation | It is the same steps every Monday. |
| 2 | Agent | It has to find out which order it is and then decide what to check. |
| 3 | Automation | It uses AI for the text, but the steps are always the same. |
| 4 | Automation | One thing happens and one message is sent. |
| 5 | Agent | It has to look at different things and make a decision. |
| 6 | Automation | It always saves the form and sends the email. |

**Scenario 3 uses AI but is still not an agent. Why?**

It is like the Reddit summary in the video. The AI only writes the summary. It doesn't decide what to do, because the steps are the same every night: get posts, summarise, send email.

**Why is an automation often a better choice than an agent?**

It is cheaper because it uses the AI less or not at all. It is faster, and easier to test because the same input takes the same path every time.

## Exercise 2

**What happened when the context window was 1, and when there was no memory? What does the context window length mean?**

With 1 I wrote that I love running, then two other messages. When I asked which sport I love it said I had not mentioned one. Without memory it forgot my name right after I had written it. With 5 it remembered my name and where I live.

The context window length is how many of the latest messages (mine and its answers) the model gets to see.

**Why not just set the context window to 1000?**

The model has to read everything again on every message. It gets slower and costs more tokens, and old things can confuse it.

## Exercise 3

| Question | Used Get Weather? |
| --- | --- |
| Should I bring an umbrella today? | Yes |
| Do I need a jacket if I go out tonight? | Yes |
| What is 12 times 7? | No |

**How did it decide?**

It compares my question with the names and descriptions of its tools. Umbrella and jacket have to do with weather, 12 times 7 doesn't. It is not perfect. The first time I asked about the umbrella it asked for my city instead, and when I asked again it used the tool.

**Explain the difference between an agent and an automation using the logs.**

In the logs the steps were different depending on the question. With the umbrella it used the model, then the weather, then the model again. With 12 times 7 it only used the model. An automation would have got the weather every time.

**What would change if OpenWeatherMap offered an MCP server?**

Then other AI apps could use the same tool, not only n8n. One advantage is that I would not have to set up every tool by hand, because the agent can see which tools the server has.

## Exercise 4

The European AQI for Åstorp was 18. 0-20 is good and 60-80 is poor.

**Explain API, HTTP request and function in your own words.**

With the vending machine, the API is the buttons that show what I can choose. The HTTP request is when I press a button. The function is what the machine does, like giving me a Coke.

In my Express API, all my routes together are the API. `GET /books` is a function that gets all the books. When I call it from Insomnia I send an HTTP request.

**What happened when you changed the tool's description to something vague?**

It still used both tools. I think it is because the name `Get air quality` says enough. If the name also was vague it would probably not know when to use it.

## Exercise 5

**Compare the answers from the bad prompt and the structured prompt.**

1. With the bad prompt I got a long answer with three different options. With the structured prompt I got one workout in two sentences.
2. With the bad prompt it wanted to help me with a shopping list. With the structured prompt it said it can only help with training.

My first version was not perfect. When I asked "Can I go cycling now?" it said it could only help with training. I added a rule that running, cycling and the gym are training, and then it answered.

**Which of the six parts made the biggest difference, and why?**

Constraints. That part made it stay on training, and it also made it say when a tool did not work instead of guessing. I also wrote there that I like chest and back, and it used that right away.

**Why would skills be better than one huge prompt?**

With ten jobs in one prompt the model has to read all the rules every time, even if it only needs one job. That costs more and it is easier to mix up the rules. With skills it only reads the rules it needs.

## Exercise 6

| What I broke | Which node failed | Error message (short) | What the message told me |
| --- | --- | --- | --- |
| Typo in the URL, `air-qualty` | Get air quality | The resource you are requesting could not be found, Not Found | The address does not exist |
| City in the wrong format, `Stockholm Sweden` | Get Weather | The resource you are requesting could not be found, city not found | The address works but it can't find the city |
| Swapped latitude and longitude | None, everything was green | No message | Nothing. I only saw that the AQI was 45 and not 18 |

**I asked an AI for help with one of the errors**

I gave it this:

> My n8n OpenWeatherMap node says "The resource you are requesting could not be found - city not found". I wrote Stockholm Sweden as the city. What is wrong?

First I asked my own agent, but it said it can only help with training, so that rule works. Then I asked Claude. It said the format was wrong and that it should be the city, a comma and the country code, like `Stockholm,SE`. That was right, `Åstorp,SE` is written like that and it works.

**Why is an error that doesn't stop the workflow more dangerous?**

When I swapped the coordinates everything was green and the answer looked normal, but the air quality was from the wrong place. If I didn't know the real number I would have believed it. With a red error I know that something is wrong.

**What is similar to Sentry, and what is different?**

In both I can see where it went wrong and read the error message. In n8n I have to open the execution and look for it myself, and I can see the data in every node. Sentry tells me when there is an error and shows the line in my code.
