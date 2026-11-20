import { Schema } from "effect"

export const Section = Schema.Struct({
  id: Schema.Int,
  heading: Schema.String,
  body: Schema.String,
})

export type Section = typeof Section.Type

export const Sections = Schema.Array(Section)

export const Row = Schema.Struct({
  id: Schema.Int,
  heading: Schema.String,
  body: Schema.String,
  first: Schema.Boolean,
  last: Schema.Boolean,
  editing: Schema.Boolean,
})

export type Row = typeof Row.Type

export const Entry = Schema.Struct({ id: Schema.Int, heading: Schema.String })

export type Entry = typeof Entry.Type

export const headingProblem = (
  sections: ReadonlyArray<Section>,
  heading: string,
  own: number | null,
): string | null => {
  const lowered = heading.toLowerCase()
  const clash = sections.some(
    (section) => section.id !== own && section.heading.toLowerCase() === lowered,
  )

  return heading === ""
    ? "Heading is required"
    : clash
      ? "Another section already has that heading"
      : null
}

export const edited = (
  sections: ReadonlyArray<Section>,
  id: number,
  heading: string,
  body: string,
): ReadonlyArray<Section> =>
  sections.map((section) => (section.id === id ? { ...section, heading, body } : section))

export const removed = (sections: ReadonlyArray<Section>, id: number): ReadonlyArray<Section> =>
  sections.filter((section) => section.id !== id)

export const moved = (
  sections: ReadonlyArray<Section>,
  id: number,
  by: number,
): ReadonlyArray<Section> => {
  const from = sections.findIndex((section) => section.id === id)
  const to = from + by
  const inRange = from >= 0 && to >= 0 && to < sections.length

  return inRange
    ? sections.map((section, index) =>
        index === from
          ? (sections.at(to) ?? section)
          : index === to
            ? (sections.at(from) ?? section)
            : section,
      )
    : sections
}

export const sameSections = (a: ReadonlyArray<Section>, b: ReadonlyArray<Section>): boolean =>
  a.length === b.length &&
  a.every((section, index) => {
    const other = b.at(index)

    return (
      other !== undefined &&
      other.id === section.id &&
      other.heading === section.heading &&
      other.body === section.body
    )
  })
