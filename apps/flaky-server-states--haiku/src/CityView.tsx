import { Schema } from "effect"
import { Props, View } from "spar"

export const CityView = View.make(
  "CityView",
  {
    city: Schema.String,
    temperature: Props.Reactive(Schema.String),
    conditions: Props.Reactive(Schema.String),
    wind: Props.Reactive(Schema.String),
    problem: Props.Reactive(Schema.String),
  },
  ({ city, temperature, conditions, wind, problem }) => (
    <section aria-label={city}>
      <h2>{city}</h2>
      <p>{temperature}</p>
      <p>{conditions}</p>
      <p>{wind}</p>
      <p>{problem}</p>
    </section>
  ),
)

export const PageView = View.make(
  "PageView",
  {
    oslo: Props.Element,
    lisbon: Props.Element,
    tokyo: Props.Element,
  },
  ({ oslo, lisbon, tokyo }) => (
    <main>
      <h1>City weather</h1>
      {oslo}
      {lisbon}
      {tokyo}
    </main>
  ),
)
