import { Effect, Stream, pipe } from "effect"
import { Events, Reactive, View } from "spar"
import { RecipeList } from "./RecipeList.ts"
import { RecipePage } from "./RecipePage.ts"
import { ShoppingPage } from "./ShoppingPage.ts"
import { findRecipe } from "./recipes.ts"
import { NotFoundView, ShellView } from "./Views.tsx"

type Route = { readonly page: "list" | "shopping" | "recipe"; readonly id: string }

const recipePath = /^\/recipes\/([^/]+)\/?$/

const parseRoute = (hash: string): Route => {
  const path = hash.replace(/^#/, "")
  const match = recipePath.exec(path)

  if (path === "/shopping") return { page: "shopping", id: "" }
  if (match !== null) return { page: "recipe", id: match[1] ?? "" }

  return { page: "list", id: "" }
}

const NotFound = View.connect(() => Effect.succeed({}))(NotFoundView)

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    const initial = yield* Effect.sync(() => window.location.hash)
    const hash = yield* Reactive.fromStream(
      initial,
      Events.fromWindow("hashchange").pipe(Stream.map(() => window.location.hash)),
    )
    const route = Reactive.map(hash, parseRoute)

    return {
      list: yield* pipe(
        Reactive.map(route, (now) => now.page === "list"),
        Reactive.when(RecipeList, {}),
      ),
      shopping: yield* pipe(
        Reactive.map(route, (now) => now.page === "shopping"),
        Reactive.when(ShoppingPage, {}),
      ),
      recipe: yield* pipe(
        Reactive.map(route, (now): ReadonlyArray<string> =>
          now.page === "recipe" && findRecipe(now.id) !== undefined ? [now.id] : [],
        ),
        Reactive.mapBy(
          (id: string) => id,
          RecipePage,
          (_id, id) => ({ id }),
        ),
      ),
      missing: yield* pipe(
        Reactive.map(route, (now) => now.page === "recipe" && findRecipe(now.id) === undefined),
        Reactive.when(NotFound, {}),
      ),
    }
  }),
)(ShellView)
