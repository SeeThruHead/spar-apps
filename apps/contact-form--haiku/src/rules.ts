import { Schema } from "effect"

export const NoTopic = "Choose a topic"

export const Problems = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  topic: Schema.String,
  message: Schema.String,
})

export type Problems = typeof Problems.Type

export const noProblems: Problems = { name: "", email: "", topic: "", message: "" }

export type Entry = {
  readonly name: string
  readonly email: string
  readonly topic: string
  readonly message: string
}

export const hasProblem = (problems: Problems): boolean =>
  problems.name !== "" || problems.email !== "" || problems.topic !== "" || problems.message !== ""

export const checkPage = (entry: Entry): Problems => ({
  name: entry.name.trim() === "" ? "Name is required" : "",
  email: entry.email.includes("@") ? "" : "Email must contain @",
  topic: entry.topic === NoTopic ? "Choose a topic" : "",
  message: entry.message.trim().length < 10 ? "Message must be at least 10 characters" : "",
})

const blockedDomains: ReadonlyArray<string> = ["blocked.test", "spam.test"]

const spamPhrases: ReadonlyArray<string> = ["free money", "click here"]

export const checkServer = (entry: Entry): Problems => {
  const domain = entry.email.slice(entry.email.indexOf("@") + 1).toLowerCase()
  const text = entry.message.toLowerCase()

  return {
    name: "",
    email: blockedDomains.includes(domain) ? "This email domain is not accepted" : "",
    topic: "",
    message: spamPhrases.some((phrase) => text.includes(phrase)) ? "This message looks like spam" : "",
  }
}
