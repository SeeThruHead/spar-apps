import { Schema } from "effect"

export const Profile = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  phone: Schema.String,
  city: Schema.String,
  bio: Schema.String,
})

export type Profile = typeof Profile.Type

export const Field = Schema.Literals(["name", "email", "phone", "city", "bio"])

export type Field = typeof Field.Type

export const Edit = Schema.Struct({ field: Field, value: Schema.String })

export type Edit = typeof Edit.Type

export const startingProfile: Profile = {
  name: "Ada Lovelace",
  email: "ada@example.test",
  phone: "555-0100",
  city: "London",
  bio: "Writes about engines.",
}
