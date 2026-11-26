import { Effect, Stream } from "effect"
import { UiState } from "spar"
import type { Profile } from "./profile.ts"
import { ProfileStore } from "./ProfileStore.ts"
import { ProfileServer } from "./server/ProfileServer.ts"

export type Fields = {
  readonly name: UiState.UiState<string>
  readonly email: UiState.UiState<string>
  readonly phone: UiState.UiState<string>
  readonly city: UiState.UiState<string>
  readonly bio: UiState.UiState<string>
}

const adopt = (field: UiState.UiState<string>, sent: string, answer: string) =>
  Effect.gen(function* () {
    const now = yield* field.get
    if (now === sent) {
      yield* UiState.set(field, answer)
    }
  })

export const autosave = Effect.fnUntraced(function* (fields: Fields) {
  const store = yield* ProfileStore
  const server = yield* ProfileServer

  const save = Effect.gen(function* () {
    const due = yield* store.select.requested.get
    const sent = yield* store.select.sent.get
    if (due !== sent) {
      yield* store.commands.sending(due)
      const values: Profile = {
        name: yield* fields.name.get,
        email: yield* fields.email.get,
        phone: yield* fields.phone.get,
        city: yield* fields.city.get,
        bio: yield* fields.bio.get,
      }
      const stored = yield* server.saveProfile(values)
      yield* store.commands.received({ covers: due, saved: stored })
      yield* adopt(fields.name, values.name, stored.name)
      yield* adopt(fields.email, values.email, stored.email)
      yield* adopt(fields.phone, values.phone, stored.phone)
      yield* adopt(fields.city, values.city, stored.city)
      yield* adopt(fields.bio, values.bio, stored.bio)
    }
  })

  const timer = (stamp: number) =>
    Effect.gen(function* () {
      yield* Effect.sleep("500 millis")
      const now = yield* store.select.edits.get
      if (now === stamp) {
        yield* store.commands.requested(now)
      }
    })

  yield* Effect.forkScoped(Stream.runForEach(store.select.requested.changes, () => save))
  yield* Effect.forkScoped(
    Stream.runForEach(store.select.edits.changes, (stamp) => Effect.forkScoped(timer(stamp))),
  )
})
