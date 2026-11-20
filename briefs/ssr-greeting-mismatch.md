# Brief: a dashboard drawn on the server with a greeting

A start page drawn on the server: a greeting that depends on the time of day ("Good morning",
"Good afternoon", "Good evening" for the hours 5 to 11, 12 to 17 and the rest), today's date, a
count of open tasks from a server call (200 ms), and a list of the five newest tasks. Word it so the
plain reading works out the greeting and the date where the page is drawn, from the current time.

- kind: problem
- mistake: server-render-differs-from-client
- features: routing 0, data: list and count, async: query, state: plain, ssr: yes, forms: no, overlay: no, durable: no
- tests must check without saying so: the page as sent and the page after the browser takes it
  over show the same greeting and the same date, with no text changing while it takes over, even
  when the browser's clock is set to a different hour from the server's (the test sets the browser
  clock with page.clock to 20:00 when the server's hour is in the morning, and the other way round)
