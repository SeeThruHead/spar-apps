import { Context, Effect, Layer } from "effect"
import type { Card } from "../people.ts"
import { firstNameOf, lastNameOf } from "../people.ts"

const teams: ReadonlyArray<string> = ["Engineering", "Design", "Sales"]

const cardOf = (id: number): Card => ({
  name: `${firstNameOf(id)} ${lastNameOf(id)}`,
  email: `${firstNameOf(id).toLowerCase()}.${lastNameOf(id).toLowerCase()}@example.test`,
  team: teams[(id - 1) % 3] ?? "",
  office: `Room ${100 + id}`,
})

export class CardServer extends Context.Service<
  CardServer,
  {
    readonly getCard: (id: number) => Effect.Effect<Card>
  }
>()("people/CardServer") {
  static readonly layer = Layer.succeed(
    CardServer,
    CardServer.of({
      getCard: (id) => Effect.as(Effect.sleep("300 millis"), cardOf(id)),
    }),
  )
}
