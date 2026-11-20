import { Option, Schema } from "effect"
import { Props, Reactive, Show, compose, withProps, withQuery } from "spar"
import { CardQuery } from "./CardQuery.ts"
import { nameOf } from "./people.ts"

const openedId = (id: number): Option.Option<number> => (id === 0 ? Option.none() : Option.some(id))

export const PersonCard = compose(
  withProps({ open: Props.Reactive(Schema.Int) }),
  withQuery("card", CardQuery, (props) => Reactive.map(props.open, openedId)),
)((props) => (
  <Show when={Reactive.map(props.open, (id) => id !== 0)}>
    <section
      class="card"
      role="dialog"
      aria-label={Reactive.map(props.open, (id) => `${nameOf(id)} card`)}
    >
      <Show when={Reactive.map(props.card.value, (found) => found === null)}>
        <p>Loading…</p>
      </Show>
      <Show when={Reactive.map(props.card.value, (found) => found !== null)}>
        <div>
          <h2>{Reactive.map(props.card.value, (found) => found?.name ?? "")}</h2>
          <p>{Reactive.map(props.card.value, (found) => `Email: ${found?.email ?? ""}`)}</p>
          <p>{Reactive.map(props.card.value, (found) => `Team: ${found?.team ?? ""}`)}</p>
          <p>{Reactive.map(props.card.value, (found) => `Office: ${found?.office ?? ""}`)}</p>
        </div>
      </Show>
    </section>
  </Show>
))
