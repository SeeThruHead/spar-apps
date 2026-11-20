# City weather

A page that shows the current weather for three cities. The weather comes from a server. There is
no real backend: the server is a single call, described below, that answers after a delay.

## The server

One call: `getWeather(city)`, where `city` is the city's name.

- It answers after **300 ms**.
- The answer is the weather record for that city:

| city | temperatureC | conditions | windKmh |
| --- | --- | --- | --- |
| Oslo | 4 | Cloudy | 18 |
| Lisbon | 19 | Sunny | 9 |
| Tokyo | 12 | Rain | 14 |

- The server counts its calls, starting at 1 when the page opens. Every third call (the 3rd, 6th,
  9th and so on) answers after the same 300 ms with the error `Service unavailable` instead of a
  record.

## The page

- A heading (level 1) "City weather".
- Below it, three regions (`role="region"`), one per city, in this order: Oslo, Lisbon, Tokyo.
  Each region has the city's name as its accessible name and starts with a heading (level 2) with
  the city's name, for example "Oslo".
- When the page opens it calls `getWeather` once for each city, in the order Oslo, Lisbon, Tokyo,
  without waiting for one answer before making the next call. The user does not have to do
  anything.

## A city's weather

When a city's record arrives, its region shows, below the heading, three lines:

- the temperature as the number followed by a space and `°C`, for example `4 °C`;
- the conditions, for example `Cloudy`;
- the wind as `Wind ` followed by the number and ` km/h`, for example `Wind 18 km/h`.

So the Oslo region reads "Oslo", "4 °C", "Cloudy", "Wind 18 km/h", and the Lisbon region reads
"Lisbon", "19 °C", "Sunny", "Wind 9 km/h".
