import { Context, Effect, Layer } from "effect"

export type Change = {
  readonly role: "Viewer" | "Editor"
  readonly permission: string
  readonly granted: boolean
}

export class Server extends Context.Service<
  Server,
  {
    readonly saveChanges: (
      changes: ReadonlyArray<Change>,
    ) => Effect.Effect<{ readonly saved: number }>
  }
>()("permissions/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      saveChanges: (changes) =>
        Effect.as(Effect.sleep("400 millis"), { saved: changes.length }),
    }),
  )
}
