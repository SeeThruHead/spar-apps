import { Effect, Schema } from "effect"
import { Store } from "spar"
import { StoreServer } from "./server/StoreServer.ts"

export const Details = Schema.Struct({
  address: Schema.String,
  hours: Schema.String,
  phone: Schema.String,
})

export const Selected = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  details: Schema.NullOr(Details),
})

const State = Schema.Struct({
  served: Schema.Finite,
  selected: Schema.NullOr(Selected),
})

type State = typeof State.Type

const Chosen = Schema.Struct({ id: Schema.Int, name: Schema.String })

const Answer = Schema.Struct({
  id: Schema.Int,
  served: Schema.Finite,
  address: Schema.String,
  hours: Schema.String,
  phone: Schema.String,
})

type Answer = typeof Answer.Type

const initialState: State = { served: 0, selected: null }

export class FinderStore extends Store.Tag<FinderStore>()("finder/FinderStore", {
  state: State,
  initialState,
  actions: {
    chosen: Store.action(
      Chosen,
      (state: State, chosen): State => ({
        ...state,
        selected: { id: chosen.id, name: chosen.name, details: null },
      }),
      (state: State, chosen): string | null =>
        state.selected?.id === chosen.id ? "That store is already selected" : null,
    ),
    answered: Store.action(
      Answer,
      (state: State, answer: Answer): State => ({
        served: answer.served,
        selected:
          state.selected !== null && state.selected.id === answer.id
            ? {
                ...state.selected,
                details: { address: answer.address, hours: answer.hours, phone: answer.phone },
              }
            : state.selected,
      }),
    ),
  },
  selectors: {
    served: Store.selector(Schema.Finite, (state: State) => state.served),
    selected: Store.selector(Schema.NullOr(Selected), (state: State) => state.selected),
  },
}) {}

export const loadDetails = Store.after(
  FinderStore.actions.chosen,
  Effect.fnUntraced(function* (payload, _state: State, send) {
    const server = yield* StoreServer
    const found = yield* server.getStore(payload.id)

    yield* send(FinderStore.actions.answered, {
      id: found.id,
      served: found.served,
      address: found.address,
      hours: found.hours,
      phone: found.phone,
    })
  }),
)
