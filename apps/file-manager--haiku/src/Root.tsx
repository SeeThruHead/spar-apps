import { Effect } from "effect"
import { Router, compose } from "spar"
import { FilesPage } from "./FilesPage.tsx"
import { folderRoute } from "./routes.ts"

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(folderRoute, FilesPage)],
      otherwise: FilesPage,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <div class="app">{props.page}</div>)
