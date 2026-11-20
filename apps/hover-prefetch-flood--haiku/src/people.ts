import { Schema } from "effect"

export const Person = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
})

export type Person = typeof Person.Type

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

export const firstNameOf = (id: number): string => firstNames[(id - 1) % 20] ?? ""

export const lastNameOf = (id: number): string => lastNames[Math.floor((id - 1) / 20)] ?? ""

export const nameOf = (id: number): string => `${firstNameOf(id)} ${lastNameOf(id)}`

export const people: ReadonlyArray<Person> = Array.from({ length: 200 }, (_, index) => ({
  id: index + 1,
  name: nameOf(index + 1),
}))
