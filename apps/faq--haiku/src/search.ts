import { Schema } from "effect"

export const Part = Schema.Struct({
  index: Schema.Finite,
  text: Schema.String,
  marked: Schema.Boolean,
})

export type Part = typeof Part.Type

const escapePattern = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// Splitting on a capturing group alternates plain text (even indexes) and matches (odd indexes),
// keeping the question's own upper and lower case.
export const segmentsOf = (text: string, term: string): ReadonlyArray<Part> =>
  term === ""
    ? [{ index: 0, text, marked: false }]
    : text
        .split(new RegExp(`(${escapePattern(term)})`, "gi"))
        .map((piece, index) => ({ index, text: piece, marked: index % 2 === 1 }))
