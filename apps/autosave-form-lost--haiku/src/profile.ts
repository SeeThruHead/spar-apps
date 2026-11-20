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

export const fields: ReadonlyArray<Field> = ["name", "email", "phone", "city", "bio"]

export const startingProfile: Profile = {
  name: "Ada Lovelace",
  email: "ada@example.test",
  phone: "555-0100",
  city: "London",
  bio: "Writes about engines.",
}

const trimSpaces = (text: string): string => text.replace(/^ +| +$/g, "")

export const trimmed = (profile: Profile): Profile => ({
  name: trimSpaces(profile.name),
  email: trimSpaces(profile.email),
  phone: trimSpaces(profile.phone),
  city: trimSpaces(profile.city),
  bio: trimSpaces(profile.bio),
})
