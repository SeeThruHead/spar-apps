import { Schema } from "effect"

export const Profile = Schema.Struct({
  displayName: Schema.String,
  email: Schema.String,
  bio: Schema.String,
})

export type Profile = typeof Profile.Type

export const Switches = Schema.Struct({
  comments: Schema.Boolean,
  mentions: Schema.Boolean,
  weekly: Schema.Boolean,
  news: Schema.Boolean,
})

export type Switches = typeof Switches.Type

export const Session = Schema.Struct({
  id: Schema.String,
  device: Schema.String,
  place: Schema.String,
  note: Schema.String,
})

export type Session = typeof Session.Type

export const NavPage = Schema.Literals(["profile", "notifications", "sessions"])

export type NavPage = typeof NavPage.Type

export const Page = Schema.Literals(["none", "profile", "notifications", "sessions"])

export type Page = typeof Page.Type

export const emptyProfile: Profile = { displayName: "", email: "", bio: "" }

export const emptySwitches: Switches = {
  comments: false,
  mentions: false,
  weekly: false,
  news: false,
}

export const sameProfile = (a: Profile, b: Profile): boolean =>
  a.displayName === b.displayName && a.email === b.email && a.bio === b.bio

export const sameSwitches = (a: Switches, b: Switches): boolean =>
  a.comments === b.comments &&
  a.mentions === b.mentions &&
  a.weekly === b.weekly &&
  a.news === b.news

const nameProblems = (profile: Profile): ReadonlyArray<string> =>
  profile.displayName.trim() === "" ? ["Display name is required"] : []

const emailProblems = (profile: Profile): ReadonlyArray<string> =>
  profile.email.includes("@") ? [] : ["Email must contain @"]

export const problemsOf = (profile: Profile): ReadonlyArray<string> => [
  ...nameProblems(profile),
  ...emailProblems(profile),
]
