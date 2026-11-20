import { Schema } from "effect"

export const CardDetails = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  team: Schema.String,
  office: Schema.String,
})

export type CardDetails = typeof CardDetails.Type

export class CardUnavailable extends Schema.TaggedError<
  CardUnavailable,
  { readonly brand: unique symbol }
>()("CardUnavailable", {}) {
  override get message() {
    return "The card could not be loaded."
  }
}

const firstNames = [
  "Ada",
  "Alan",
  "Barbara",
  "Claude",
  "Donald",
  "Edsger",
  "Frances",
  "Grace",
  "Hedy",
  "Ivan",
  "Joan",
  "Ken",
  "Linus",
  "Margaret",
  "Niklaus",
  "Ole",
  "Radia",
  "Sophie",
  "Tim",
  "Vint",
]

const lastNames = [
  "Abbott",
  "Baker",
  "Carter",
  "Dalton",
  "Ellis",
  "Foster",
  "Garcia",
  "Hughes",
  "Ito",
  "Jensen",
]

const teams = ["Engineering", "Design", "Sales"]

export const ids: ReadonlyArray<number> = Array.from({ length: 200 }, (_, index) => index + 1)

export const firstName = (id: number): string => firstNames[(id - 1) % 20] ?? ""

export const lastName = (id: number): string => lastNames[Math.floor((id - 1) / 20)] ?? ""

export const fullName = (id: number): string => `${firstName(id)} ${lastName(id)}`

export const cardOf = (id: number): CardDetails => ({
  name: fullName(id),
  email: `${firstName(id).toLowerCase()}.${lastName(id).toLowerCase()}@example.test`,
  team: teams[(id - 1) % 3] ?? "",
  office: `Room ${100 + id}`,
})
