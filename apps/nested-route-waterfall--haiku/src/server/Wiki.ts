import { Context, Effect, Layer } from "effect"
import type { Page, PageEntry, Space } from "../model.ts"

type Entry = Page & { readonly space: string }

const spaceNames: ReadonlyArray<{ readonly id: string; readonly name: string }> = [
  { id: "eng", name: "Engineering" },
  { id: "design", name: "Design" },
]

const pageEntries: ReadonlyArray<Entry> = [
  {
    space: "eng",
    id: "onboarding",
    title: "Onboarding",
    body: "Start by reading the setup guide and asking for repository access.",
  },
  {
    space: "eng",
    id: "deploys",
    title: "Deploying",
    body: "Deploys go out every Tuesday and Thursday after the checks pass.",
  },
  {
    space: "eng",
    id: "oncall",
    title: "On-call rota",
    body: "Each engineer is on call for one week in turn.",
  },
  {
    space: "design",
    id: "brand",
    title: "Brand colours",
    body: "Our primary colour is deep teal; use it sparingly.",
  },
  {
    space: "design",
    id: "icons",
    title: "Icon set",
    body: "All icons are drawn on a 24 pixel grid.",
  },
]

const spaceFor = (spaceId: string): Space | null => {
  const found = spaceNames.find((space) => space.id === spaceId)

  return found === undefined
    ? null
    : {
        id: found.id,
        name: found.name,
        pages: pageEntries
          .filter((entry) => entry.space === found.id)
          .map((entry): PageEntry => ({ id: entry.id, title: entry.title })),
      }
}

const pageFor = (spaceId: string, pageId: string): Page | null => {
  const found = pageEntries.find((entry) => entry.space === spaceId && entry.id === pageId)

  return found === undefined ? null : { id: found.id, title: found.title, body: found.body }
}

export class Wiki extends Context.Service<
  Wiki,
  {
    readonly getSpace: (spaceId: string) => Effect.Effect<Space | null>
    readonly getPage: (spaceId: string, pageId: string) => Effect.Effect<Page | null>
  }
>()("wiki/Wiki") {
  static readonly layer = Layer.succeed(
    Wiki,
    Wiki.of({
      getSpace: (spaceId) => Effect.map(Effect.sleep("300 millis"), () => spaceFor(spaceId)),
      getPage: (spaceId, pageId) =>
        Effect.map(Effect.sleep("300 millis"), () => pageFor(spaceId, pageId)),
    }),
  )
}
