import { Schema } from "effect"

export const HeadingField = Schema.String.check(
  Schema.makeFilter((text) => text.trim().length > 0 || "Heading is required"),
)

export const DUPLICATE = "Another section already has that heading"

export const taken = (
  sections: ReadonlyArray<{ readonly id: number; readonly heading: string }>,
  heading: string,
  except: number | null,
): boolean =>
  sections.some(
    (section) =>
      section.id !== except && section.heading.trim().toLowerCase() === heading.trim().toLowerCase(),
  )
