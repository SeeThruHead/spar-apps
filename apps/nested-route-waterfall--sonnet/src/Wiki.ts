import { Effect, Option, Schema, pipe } from "effect"
import { Props, Query, Reactive, Router, View } from "spar"
import type { PageData, PageInput, SpaceData } from "./api.ts"
import { PageQuery, SpaceQuery } from "./queries.ts"
import { PageParams, SpaceParams, home, pageRoute, spaceRoute } from "./routes.ts"
import {
  CurrentLinkView,
  HomeView,
  MissingView,
  PageAreaView,
  PageBodyView,
  PageLoadingView,
  PageMissingView,
  PageRowView,
  PickPageView,
  PlainLinkView,
  RootView,
  RouteHostView,
  SpaceContentView,
  SpaceLoadingView,
  SpaceMissingView,
  SpaceScreenView,
} from "./WikiView.tsx"

type PageItem = { readonly space: string; readonly id: string; readonly title: string }

type Mode = "none" | "loading" | "missing" | "found"

const modeOf = (status: Query.Status, value: SpaceData | PageData | null): Mode => {
  if (status === "waiting") return "none"
  if (value !== null) return "found"

  return status === "loaded" ? "missing" : "loading"
}

const inputOf = (space: string, page: string): Option.Option<PageInput> =>
  page === "" ? Option.none() : Option.some({ space, page })

const itemsOf = (found: SpaceData | null): ReadonlyArray<PageItem> =>
  found === null
    ? []
    : found.pages.map((page) => ({ space: found.id, id: page.id, title: page.title }))

const is = (wanted: Mode) => (now: Mode): boolean => now === wanted

const PageRow = View.taking(
  {
    title: Props.Reactive(Schema.String),
    current: Props.Reactive(Schema.Boolean),
    link: Router.Link,
  },
  Effect.fnUntraced(function* ({ title, current, link }) {
    return {
      here: yield* pipe(current, Reactive.when(CurrentLinkView, { title, link })),
      elsewhere: yield* pipe(
        Reactive.map(current, (now) => !now),
        Reactive.when(PlainLinkView, { title, link }),
      ),
    }
  }),
)(PageRowView)

const PageArea = View.taking(
  { space: Props.Reactive(Schema.String), page: Props.Reactive(Schema.String) },
  Effect.fnUntraced(function* ({ space, page }) {
    const both = yield* Reactive.zip(space, page)
    const loaded = yield* PageQuery.ask(Reactive.map(both, ([s, p]) => inputOf(s, p)))
    const state = yield* Reactive.zip(loaded.status, loaded.value)
    const mode = Reactive.map(state, ([status, value]) => modeOf(status, value))

    return {
      pick: yield* pipe(Reactive.map(mode, is("none")), Reactive.when(PickPageView, {})),
      loading: yield* pipe(Reactive.map(mode, is("loading")), Reactive.when(PageLoadingView, {})),
      missing: yield* pipe(Reactive.map(mode, is("missing")), Reactive.when(PageMissingView, {})),
      found: yield* pipe(
        Reactive.map(mode, is("found")),
        Reactive.when(PageBodyView, {
          title: Reactive.map(loaded.value, (now) => now?.title ?? ""),
          body: Reactive.map(loaded.value, (now) => now?.body ?? ""),
        }),
      ),
    }
  }),
)(PageAreaView)

const SpaceContent = View.taking(
  { space: Props.Reactive(Schema.String), page: Props.Reactive(Schema.String) },
  Effect.fnUntraced(function* ({ space, page }) {
    const router = yield* Router.Router
    const loaded = yield* SpaceQuery.ask(space)

    return {
      name: Reactive.map(loaded.value, (now) => now?.name ?? ""),
      rows: yield* pipe(
        Reactive.map(loaded.value, itemsOf),
        Reactive.mapBy(
          (item: PageItem) => `${item.space}/${item.id}`,
          PageRow,
          (item, key) => {
            const [spaceId = "", pageId = ""] = key.split("/")

            return {
              title: Reactive.map(item, (now) => now.title),
              current: Reactive.map(page, (now) => now === pageId),
              link: router.link(pageRoute, { space: spaceId, page: pageId }),
            }
          },
        ),
      ),
      area: yield* View.child(PageArea, { space, page }),
    }
  }),
)(SpaceContentView)

const SpaceScreen = View.taking(
  { space: Props.Reactive(Schema.String), page: Props.Reactive(Schema.String) },
  Effect.fnUntraced(function* ({ space, page }) {
    const loaded = yield* SpaceQuery.ask(space)
    const state = yield* Reactive.zip(loaded.status, loaded.value)
    const mode = Reactive.map(state, ([status, value]) => modeOf(status, value))
    const waiting = Reactive.map(mode, (now) => now === "loading" || now === "none")

    return {
      loading: yield* pipe(waiting, Reactive.when(SpaceLoadingView, {})),
      missing: yield* pipe(Reactive.map(mode, is("missing")), Reactive.when(SpaceMissingView, {})),
      content: yield* pipe(
        Reactive.map(mode, is("found")),
        Reactive.when(SpaceContent, { space, page }),
      ),
    }
  }),
)(SpaceScreenView)

const SpaceRoute = View.taking(
  { params: Props.Reactive(SpaceParams) },
  Effect.fnUntraced(function* ({ params }) {
    return {
      screen: yield* View.child(SpaceScreen, {
        space: Reactive.map(params, (now) => now.space),
        page: Reactive.succeed(""),
      }),
    }
  }),
)(RouteHostView)

const PageRoute = View.taking(
  { params: Props.Reactive(PageParams) },
  Effect.fnUntraced(function* ({ params }) {
    return {
      screen: yield* View.child(SpaceScreen, {
        space: Reactive.map(params, (now) => now.space),
        page: Reactive.map(params, (now) => now.page),
      }),
    }
  }),
)(RouteHostView)

export const Wiki = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    return {
      engineering: router.link(spaceRoute, { space: "eng" }),
      design: router.link(spaceRoute, { space: "design" }),
      page: yield* Router.outlet({
        routes: [
          Router.on(home, HomeView),
          Router.live(spaceRoute, SpaceRoute),
          Router.live(pageRoute, PageRoute),
        ],
        otherwise: MissingView,
      }),
    }
  }),
)(RootView)
