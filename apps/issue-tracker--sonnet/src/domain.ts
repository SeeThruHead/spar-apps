import { Schema } from "effect"

export const Choice = Schema.Struct({ value: Schema.String, text: Schema.String })

export type Choice = typeof Choice.Type

export type Filters = {
  readonly project: string
  readonly state: string
  readonly label: string
  readonly assignee: string
}

export type RawFilters = {
  readonly project: string
  readonly state?: string | undefined
  readonly label?: string | undefined
  readonly assignee?: string | undefined
}

const projects: ReadonlyArray<{ readonly key: string; readonly name: string }> = [
  { key: "web", name: "Web app" },
  { key: "api", name: "API" },
]

const people: ReadonlyArray<{ readonly key: string; readonly name: string }> = [
  { key: "ada", name: "Ada" },
  { key: "grace", name: "Grace" },
  { key: "alan", name: "Alan" },
]

export const projectNameOf = (key: string): string | null =>
  projects.find((project) => project.key === key)?.name ?? null

export const personName = (key: string | null): string =>
  people.find((person) => person.key === key)?.name ?? "Unassigned"

export const stateWord = (state: string): string => (state === "closed" ? "Closed" : "Open")

export const stateChoices: ReadonlyArray<Choice> = [
  { value: "open", text: "Open" },
  { value: "closed", text: "Closed" },
  { value: "all", text: "All" },
]

export const labelChoices: ReadonlyArray<Choice> = [
  { value: "", text: "Any label" },
  { value: "bug", text: "bug" },
  { value: "feature", text: "feature" },
  { value: "docs", text: "docs" },
]

export const assigneeChoices: ReadonlyArray<Choice> = [
  { value: "", text: "Anyone" },
  { value: "ada", text: "Ada" },
  { value: "grace", text: "Grace" },
  { value: "alan", text: "Alan" },
  { value: "none", text: "Unassigned" },
]

export const valueOf = (choices: ReadonlyArray<Choice>, text: string): string =>
  choices.find((choice) => choice.text === text)?.value ?? ""

const valid = (
  value: string | undefined,
  choices: ReadonlyArray<Choice>,
  fallback: string,
): string =>
  value !== undefined && choices.some((choice) => choice.value === value) ? value : fallback

export const filtersOf = (raw: RawFilters): Filters => ({
  project: raw.project,
  state: valid(raw.state, stateChoices, "open"),
  label: valid(raw.label, labelChoices, ""),
  assignee: valid(raw.assignee, assigneeChoices, ""),
})

export const searchOf = (filters: Filters) => ({
  project: filters.project,
  ...(filters.state === "open" ? {} : { state: filters.state }),
  ...(filters.label === "" ? {} : { label: filters.label }),
  ...(filters.assignee === "" ? {} : { assignee: filters.assignee }),
})

export const issueInput = (filters: Filters) => ({
  project: filters.project,
  state: filters.state,
  label: filters.label === "" ? "any" : filters.label,
  assignee: filters.assignee === "" ? "any" : filters.assignee,
})
