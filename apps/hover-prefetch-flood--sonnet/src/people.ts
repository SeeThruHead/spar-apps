import { Schema } from "effect"

export const Card = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  team: Schema.String,
  office: Schema.String,
})

export type Card = typeof Card.Type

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

const firstOf = (id: number): string => firstNames[(id - 1) % 20] ?? ""

const lastOf = (id: number): string => lastNames[Math.floor((id - 1) / 20)] ?? ""

export const fullName = (id: number): string => `${firstOf(id)} ${lastOf(id)}`

export const ids: ReadonlyArray<number> = Array.from({ length: 200 }, (_, index) => index + 1)

export const cardFor = (id: number): Card => ({
  name: fullName(id),
  email: `${firstOf(id).toLowerCase()}.${lastOf(id).toLowerCase()}@example.test`,
  team: teams[(id - 1) % 3] ?? "",
  office: `Room ${100 + id}`,
})
