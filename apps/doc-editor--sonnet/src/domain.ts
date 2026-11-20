import { Schema } from "effect"

export const Section = Schema.Struct({
  id: Schema.Int,
  heading: Schema.String,
  body: Schema.String,
})

export type Section = typeof Section.Type

export const Sections = Schema.Array(Section)

export const startingSections: ReadonlyArray<Section> = [
  { id: 1, heading: "Introduction", body: "This document describes the garden project." },
  { id: 2, heading: "Planting", body: "Tomatoes go in the south bed in May." },
  { id: 3, heading: "Watering", body: "Water the beds every second morning." },
]

export const problemWith = (
  sections: ReadonlyArray<Section>,
  heading: string,
  ownId: number,
): string => {
  if (heading === "") return "Heading is required"

  const taken = sections.some(
    (section) => section.id !== ownId && section.heading.toLowerCase() === heading.toLowerCase(),
  )

  return taken ? "Another section already has that heading" : ""
}

export const swapped = (
  sections: ReadonlyArray<Section>,
  id: number,
  by: number,
): ReadonlyArray<Section> => {
  const index = sections.findIndex((section) => section.id === id)
  const target = index + by
  const here = sections[index]
  const there = sections[target]

  if (index < 0 || target < 0 || here === undefined || there === undefined) return sections

  return sections.map((section, place) => {
    if (place === index) return there

    return place === target ? here : section
  })
}
