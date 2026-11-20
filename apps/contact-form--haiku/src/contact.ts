import { Schema } from "effect"

export const Field = Schema.Literals(["name", "email", "topic", "message"])

export type Field = typeof Field.Type

export const Problem = Schema.Struct({ field: Field, text: Schema.String })

export type Problem = typeof Problem.Type

export const Values = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  topic: Schema.String,
  message: Schema.String,
})

export type Values = typeof Values.Type

export const chooseTopic = "Choose a topic"

export const problem = (field: Field, text: string): Problem => ({ field, text })

export const pageProblems = (values: Values): ReadonlyArray<Problem> => [
  ...(values.name.trim() === "" ? [problem("name", "Name is required")] : []),
  ...(values.email.includes("@") ? [] : [problem("email", "Email must contain @")]),
  ...(values.topic === chooseTopic ? [problem("topic", "Choose a topic")] : []),
  ...(values.message.trim().length >= 10
    ? []
    : [problem("message", "Message must be at least 10 characters")]),
]
