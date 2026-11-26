import { Schema } from "effect"

export const noTopic = "Choose a topic"

export const Problem = Schema.Struct({ field: Schema.String, message: Schema.String })

export type Problem = typeof Problem.Type

export const Draft = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  topic: Schema.String,
  message: Schema.String,
})

export type Draft = typeof Draft.Type

export const Outcome = Schema.Struct({
  reference: Schema.String,
  problems: Schema.Array(Problem),
})

export type Outcome = typeof Outcome.Type

type Check = { readonly failed: boolean; readonly field: string; readonly message: string }

const failing = (checks: ReadonlyArray<Check>): ReadonlyArray<Problem> =>
  checks
    .filter((check) => check.failed)
    .map(({ field, message }) => ({ field, message }))

export const pageProblems = (draft: Draft): ReadonlyArray<Problem> =>
  failing([
    { failed: draft.name.trim() === "", field: "name", message: "Name is required" },
    { failed: !draft.email.includes("@"), field: "email", message: "Email must contain @" },
    { failed: draft.topic === noTopic, field: "topic", message: "Choose a topic" },
    {
      failed: draft.message.trim().length < 10,
      field: "message",
      message: "Message must be at least 10 characters",
    },
  ])

export const serverProblems = (draft: Draft): ReadonlyArray<Problem> => {
  const domain = draft.email.slice(draft.email.indexOf("@") + 1).toLowerCase()
  const text = draft.message.toLowerCase()

  return failing([
    {
      failed: ["blocked.test", "spam.test"].includes(domain),
      field: "email",
      message: "This email domain is not accepted",
    },
    {
      failed: ["free money", "click here"].some((phrase) => text.includes(phrase)),
      field: "message",
      message: "This message looks like spam",
    },
  ])
}

export const problemOf = (problems: ReadonlyArray<Problem>, field: string): string =>
  problems.find((problem) => problem.field === field)?.message ?? ""
