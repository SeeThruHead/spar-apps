import { Context, Effect, Layer } from "effect"
import type { PageData, SpaceData } from "../api.ts"
import { ServerUnreachable } from "../api.ts"

export { ServerUnreachable }

type Entry = {
  readonly id: string
  readonly name: string
  readonly pages: ReadonlyArray<PageData>
}

const wiki: ReadonlyArray<Entry> = [
  {
    id: "eng",
    name: "Engineering",
    pages: [
      {
        id: "onboarding",
        title: "Onboarding",
        body: "Start by reading the setup guide and asking for repository access.",
      },
      {
        id: "deploys",
        title: "Deploying",
        body: "Deploys go out every Tuesday and Thursday after the checks pass.",
      },
      {
        id: "oncall",
        title: "On-call rota",
        body: "Each engineer is on call for one week in turn.",
      },
    ],
  },
  {
    id: "design",
    name: "Design",
    pages: [
      {
        id: "brand",
        title: "Brand colours",
        body: "Our primary colour is deep teal; use it sparingly.",
      },
      {
        id: "icons",
        title: "Icon set",
        body: "All icons are drawn on a 24 pixel grid.",
      },
    ],
  },
]

const spaceOf = (spaceId: string): SpaceData | null => {
  const found = wiki.find((entry) => entry.id === spaceId)

  return found === undefined
    ? null
    : {
        id: found.id,
        name: found.name,
        pages: found.pages.map((page) => ({ id: page.id, title: page.title })),
      }
}

const pageOf = (spaceId: string, pageId: string): PageData | null => {
  const found = wiki.find((entry) => entry.id === spaceId)
  const page = found?.pages.find((candidate) => candidate.id === pageId)

  return page === undefined ? null : page
}

export class Server extends Context.Service<
  Server,
  {
    readonly getSpace: (spaceId: string) => Effect.Effect<SpaceData | null, ServerUnreachable>
    readonly getPage: (
      spaceId: string,
      pageId: string,
    ) => Effect.Effect<PageData | null, ServerUnreachable>
  }
>()("wiki/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.succeed(
      Server.of({
        getSpace: (spaceId) => Effect.as(Effect.sleep("300 millis"), spaceOf(spaceId)),
        getPage: (spaceId, pageId) =>
          Effect.as(Effect.sleep("300 millis"), pageOf(spaceId, pageId)),
      }),
    ),
  )
}
