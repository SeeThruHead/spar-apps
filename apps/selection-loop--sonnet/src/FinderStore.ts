import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"

export type StoreSummary = { readonly id: number; readonly name: string }

export const stores: ReadonlyArray<StoreSummary> = [
  { id: 1, name: "Harbour Street" },
  { id: 2, name: "Mill Lane" },
  { id: 3, name: "Station Road" },
  { id: 4, name: "Market Square" },
]

const nameOf = (id: number): string => stores.find((store) => store.id === id)?.name ?? ""

const Details = Schema.Struct({
  address: Schema.String,
  hours: Schema.String,
  phone: Schema.String,
})

const Selected = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  details: Schema.NullOr(Details),
})

const State = Schema.Struct({
  selected: Schema.NullOr(Selected),
  served: Schema.Finite,
})

type State = typeof State.Type

const Choice = Schema.Struct({ id: Schema.Int })

type Choice = typeof Choice.Type

const Answer = Schema.Struct({
  id: Schema.Int,
  address: Schema.String,
  hours: Schema.String,
  phone: Schema.String,
  served: Schema.Finite,
})

type Answer = typeof Answer.Type

const initialState: State = { selected: null, served: 0 }

const line = (label: string, value: string | undefined): string => `${label}: ${value ?? ""}`

export class FinderStore extends Store.Tag<FinderStore>()("finder/Finder", {
  state: State,
  initialState,
  actions: {
    selected: Store.action(
      Choice,
      (_state: State, choice: Choice): State => ({
        ..._state,
        selected: { id: choice.id, name: nameOf(choice.id), details: null },
      }),
      (state: State, choice: Choice) =>
        state.selected !== null && state.selected.id === choice.id
          ? "That store is already selected"
          : null,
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
    served: Store.selector(Schema.String, (state: State) => String(state.served)),
    selectedId: Store.selector(Schema.NullOr(Schema.Int), (state: State) =>
      state.selected === null ? null : state.selected.id,
    ),
    hasSelection: Store.selector(Schema.Boolean, (state: State) => state.selected !== null),
    noSelection: Store.selector(Schema.Boolean, (state: State) => state.selected === null),
    name: Store.selector(Schema.String, (state: State) =>
      state.selected === null ? "" : state.selected.name,
    ),
    loaded: Store.selector(
      Schema.Boolean,
      (state: State) => state.selected !== null && state.selected.details !== null,
    ),
    loading: Store.selector(
      Schema.Boolean,
      (state: State) => state.selected !== null && state.selected.details === null,
    ),
    address: Store.selector(Schema.String, (state: State) =>
      line("Address", state.selected?.details?.address),
    ),
    hours: Store.selector(Schema.String, (state: State) =>
      line("Hours", state.selected?.details?.hours),
    ),
    phone: Store.selector(Schema.String, (state: State) =>
      line("Phone", state.selected?.details?.phone),
    ),
  },
}) {}

export const loadDetails = Store.after(
  FinderStore.actions.selected,
  (choice, _state: State, send) =>
    Effect.gen(function* () {
      const server = yield* Server
      const answer = yield* server.getStore(choice.id)

      yield* send(FinderStore.actions.answered, answer)
    }),
)
