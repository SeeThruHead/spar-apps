import { Context } from "effect"

export class InBrowser extends Context.Service<InBrowser, { readonly inBrowser: boolean }>()(
  "dashboard/InBrowser",
) {}
