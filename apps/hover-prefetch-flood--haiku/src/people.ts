import { Schema } from "effect"

export const Card = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  team: Schema.String,
  office: Schema.String,
})

export type Card = typeof Card.Type

const firstNames: ReadonlyArray<string> = [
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

const lastNames: ReadonlyArray<string> = [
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

const teams: ReadonlyArray<string> = ["Engineering", "Design", "Sales"]

const pick = (list: ReadonlyArray<string>, index: number): string =>
  list[index % list.length] ?? ""

const firstOf = (id: number): string => pick(firstNames, id - 1)

const lastOf = (id: number): string => pick(lastNames, Math.floor((id - 1) / 20))

export const nameOf = (id: number): string => `${firstOf(id)} ${lastOf(id)}`

export const cardOf = (id: number): Card => ({
  name: nameOf(id),
  email: `${firstOf(id).toLowerCase()}.${lastOf(id).toLowerCase()}@example.test`,
  team: pick(teams, id - 1),
  office: `Room ${100 + id}`,
})
