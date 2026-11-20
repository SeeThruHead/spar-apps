import { Schema } from "effect"
import { Props, View } from "spar"

export const CityView = View.make(
  "CityView",
  {
    name: Schema.String,
    status: Props.Reactive(Schema.String),
    temperature: Props.Reactive(Schema.String),
    conditions: Props.Reactive(Schema.String),
    wind: Props.Reactive(Schema.String),
    problem: Props.Reactive(Schema.String),
  },
  ({ name, status, temperature, conditions, wind, problem }) => (
    <section class="city" aria-label={name}>
      <h2>{name}</h2>
      <p class="status">{status}</p>
      <p class="temperature">{temperature}</p>
      <p class="conditions">{conditions}</p>
      <p class="wind">{wind}</p>
      <p class="problem">{problem}</p>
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
