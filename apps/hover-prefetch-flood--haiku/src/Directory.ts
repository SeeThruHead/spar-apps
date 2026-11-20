import { Effect, Schema, pipe } from "effect"
import { Reactive, UiState, View } from "spar"
import { CallsStore } from "./CallsStore.ts"
import { OpenCard } from "./OpenCard.ts"
import { DirectoryView, PersonRowView } from "./PeopleView.tsx"
import { people } from "./people.ts"
import type { Person } from "./people.ts"

export const Directory = View.connect(
  Effect.fnUntraced(function* () {
    const calls = yield* CallsStore
    const hovered = yield* UiState.make("hovered", Schema.Int, 0)
    const focused = yield* UiState.make("focused", Schema.Int, 0)

    const both = yield* Reactive.zip(hovered, focused)
    const open = Reactive.map(both, ([over, focus]) => (over === 0 ? focus : over))

    const rows = yield* pipe(
      Reactive.succeed(people),
      Reactive.mapBy(
        (person: Person) => String(person.id),
        PersonRowView,
        (person, key) => ({
          id: Number(key),
          name: Reactive.map(person, (now) => now.name),
          hovered,
          focused,
        }),
      ),
    )

    const card = yield* pipe(
      Reactive.map(open, (now) => now !== 0),
      Reactive.when(OpenCard, { id: open }),
    )

    return {
      calls: calls.select.count,
      rows,
      card,
    }
  }),
)(DirectoryView)
