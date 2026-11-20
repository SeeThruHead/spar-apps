import { Schema } from "effect"

export const Status = Schema.Literals(["Running", "Passed", "Failed"])

export const Build = Schema.Struct({
  id: Schema.String,
  project: Schema.String,
  status: Status,
})

export type Build = typeof Build.Type

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {
  override get message() {
    return "The build server did not answer."
  }
}

export const buildsAt = (call: number): ReadonlyArray<Build> => [
  { id: "#101", project: "web-frontend", status: call <= 2 ? "Running" : "Passed" },
  { id: "#102", project: "api-server", status: call <= 4 ? "Running" : "Failed" },
  { id: "#103", project: "docs-site", status: "Running" },
]
