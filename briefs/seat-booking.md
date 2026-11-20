# Brief: seat booking
A cinema seat map (8 rows of 12), seats taken from a server (300 ms), choose up to 6 seats, a hold on the chosen seats from the server that expires after 2 minutes with a countdown, then pay. A seat taken by someone else while choosing is refused with a message.
- kind: good
- features: routing 1, data: grid, async: commands with answers and a timer, state: machine (choosing, holding, paying, booked, expired), ssr: no, forms: yes, overlay: no, durable: no
- reaches: Store guards, Store.after with a schedule, Query
