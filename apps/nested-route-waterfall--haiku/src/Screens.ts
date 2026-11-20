import { Effect, Option, Schema, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import type { PageEntry, PageKey } from "./model.ts"
import { PageParams, SpaceParams } from "./model.ts"
import { PageQuery, SpaceQuery } from "./queries.ts"
import { pageRoute } from "./routes.ts"
import {
  CurrentPageLinkView,
  FrameView,
  LoadingSpaceView,
  PageContentView,
  PageLoadingView,
  PageMissingView,
  PageRowView,
  PickView,
  PlainPageLinkView,
  ReadyView,
  ScreenView,
  SpaceMissingView,
} from "./Views.tsx"

const PlainPageLink = View.taking(
  { title: Props.Reactive(Schema.String), link: Router.Link },
  (outer) => Effect.succeed(outer),
)(PlainPageLinkView)

const CurrentPageLink = View.taking(
  { title: Props.Reactive(Schema.String), link: Router.Link },
  (outer) => Effect.succeed(outer),
)(CurrentPageLinkView)

const PageRow = View.taking(
  {
    title: Props.Reactive(Schema.String),
    link: Router.Link,
    current: Props.Reactive(Schema.Boolean),
  },
  Effect.fnUntraced(function* (outer) {
    return {
      plain: yield* pipe(
        Reactive.map(outer.current, (now) => !now),
        Reactive.when(PlainPageLink, { title: outer.title, link: outer.link }),
      ),
      marked: yield* pipe(
        outer.current,
        Reactive.when(CurrentPageLink, { title: outer.title, link: outer.link }),
      ),
    }
  }),
)(PageRowView)

const PickPage = View.connect(() => Effect.succeed({}))(PickView)

const PageLoading = View.connect(() => Effect.succeed({}))(PageLoadingView)

const PageMissing = View.connect(() => Effect.succeed({}))(PageMissingView)

const PageContent = View.taking(
  { title: Props.Reactive(Schema.String), body: Props.Reactive(Schema.String) },
  (outer) => Effect.succeed(outer),
)(PageContentView)

const LoadingSpace = View.connect(() => Effect.succeed({}))(LoadingSpaceView)

const SpaceMissing = View.connect(() => Effect.succeed({}))(SpaceMissingView)

const Ready = View.taking(
  {
    space: Props.Reactive(Schema.String),
    page: Props.Reactive(Schema.NullOr(Schema.String)),
  },
  Effect.fnUntraced(function* ({ space, page }) {
    const router = yield* Router.Router
    const spaceId = yield* space.get
    const loaded = yield* SpaceQuery.ask(space)
    const both = yield* Reactive.zip(space, page)
    const pageInput = Reactive.map(both, ([id, chosen]) =>
      chosen === null
        ? Option.none<PageKey>()
        : Option.some<PageKey>({ space: id, page: chosen }),
    )
    const shown = yield* PageQuery.ask(pageInput)
    const current = yield* Reactive.zip(shown.status, shown.value)

    return {
      name: Reactive.map(loaded.value, (found) => found?.name ?? ""),
      rows: yield* pipe(
        Reactive.map(loaded.value, (found) => found?.pages ?? []),
        Reactive.mapBy(
          (entry: PageEntry) => entry.id,
          PageRow,
          (entry, id) => ({
            title: Reactive.map(entry, (now) => now.title),
            link: router.link(pageRoute, { space: spaceId, page: id }),
            current: Reactive.map(page, (now) => now === id),
          }),
        ),
      ),
      pick: yield* pipe(
        Reactive.map(page, (chosen) => chosen === null),
        Reactive.when(PickPage, {}),
      ),
      loading: yield* pipe(
        Reactive.map(current, ([status]) => status === "loading"),
        Reactive.when(PageLoading, {}),
      ),
      missing: yield* pipe(
        Reactive.map(current, ([status, found]) => status === "loaded" && found === null),
        Reactive.when(PageMissing, {}),
      ),
      shown: yield* pipe(
        Reactive.map(current, ([status, found]) => status === "loaded" && found !== null),
        Reactive.when(PageContent, {
          title: Reactive.map(shown.value, (found) => found?.title ?? ""),
          body: Reactive.map(shown.value, (found) => found?.body ?? ""),
        }),
      ),
    }
  }),
)(ReadyView)

const Screen = View.taking(
  {
    space: Props.Reactive(Schema.String),
    page: Props.Reactive(Schema.NullOr(Schema.String)),
  },
  Effect.fnUntraced(function* ({ space, page }) {
    const loaded = yield* SpaceQuery.ask(space)
    const state = yield* Reactive.zip(loaded.status, loaded.value)

    return {
      loading: yield* pipe(
        Reactive.map(state, ([status]) => status !== "loaded"),
        Reactive.when(LoadingSpace, {}),
      ),
      missing: yield* pipe(
        Reactive.map(state, ([status, found]) => status === "loaded" && found === null),
        Reactive.when(SpaceMissing, {}),
      ),
      ready: yield* pipe(
        Reactive.map(state, ([status, found]) => status === "loaded" && found !== null),
        Reactive.when(Ready, { space, page }),
      ),
    }
  }),
)(ScreenView)

export const SpaceOnly = View.taking(
  { params: Props.Reactive(SpaceParams) },
  Effect.fnUntraced(function* ({ params }) {
    return {
      screen: yield* View.child(Screen, {
        space: Reactive.map(params, (now) => now.space),
        page: Reactive.succeed<string | null>(null),
      }),
    }
  }),
)(FrameView)

export const SpacePage = View.taking(
  { params: Props.Reactive(PageParams) },
  Effect.fnUntraced(function* ({ params }) {
    return {
      screen: yield* View.child(Screen, {
        space: Reactive.map(params, (now) => now.space),
        page: Reactive.map(params, (now) => now.page),
      }),
    }
  }),
)(FrameView)
