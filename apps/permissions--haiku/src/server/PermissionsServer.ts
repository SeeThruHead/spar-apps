import { Context, Effect, Layer } from "effect"
import type { Change } from "../Matrix.ts"

export class PermissionsServer extends Context.Service<
  PermissionsServer,
  {
    readonly saveChanges: (changes: ReadonlyArray<Change>) => Effect.Effect<{ readonly saved: number }>
  }
>()("permissions/Server") {
  static readonly layer = Layer.succeed(
    PermissionsServer,
    PermissionsServer.of({
      saveChanges: (changes) => Effect.as(Effect.sleep("400 millis"), { saved: changes.length }),
    }),
  )
}
