import { Context, Effect, Layer, Ref, Schema } from "effect"
import { initialPeople } from "../domain.ts"

export class InviteRefused extends Schema.TaggedError<
  InviteRefused,
  { readonly brand: unique symbol }
>()("InviteRefused", { reason: Schema.String }) {
  override get message() {
    return this.reason
  }
}

export class ShareServer extends Context.Service<
  ShareServer,
  {
    readonly invite: (email: string, role: string) => Effect.Effect<void, InviteRefused>
    readonly remove: (email: string) => Effect.Effect<void>
  }
>()("share/Server") {
  static readonly layer = Layer.effect(
    ShareServer,
    Effect.gen(function* () {
      const emails = yield* Ref.make<ReadonlyArray<string>>(initialPeople.map((person) => person.email))

      const invite = Effect.fn("ShareServer.invite")(function* (email: string, role: string) {
        yield* Effect.annotateCurrentSpan({ "invite.email": email, "invite.role": role })
        yield* Effect.sleep("600 millis")

        const known = yield* Ref.get(emails)
        const lower = email.toLowerCase()

        if (known.some((other) => other.toLowerCase() === lower)) {
          return yield* new InviteRefused({ reason: `${email} already has access` })
        }
        if (lower.endsWith("@blocked.test")) {
          return yield* new InviteRefused({
            reason: "Invitations to blocked.test are not allowed",
          })
        }

        yield* Ref.update(emails, (all) => [...all, email])
      })

      const remove = Effect.fn("ShareServer.remove")(function* (email: string) {
        yield* Effect.sleep("400 millis")
        yield* Ref.update(emails, (all) => all.filter((other) => other !== email))
      })

      return ShareServer.of({ invite, remove })
    }),
  )
}
