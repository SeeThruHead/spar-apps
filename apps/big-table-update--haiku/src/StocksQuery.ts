import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Exchange } from "./server/Exchange.ts"
import { Stock } from "./stocks.ts"

export class StocksQuery extends Query.Tag<StocksQuery>()("ticker/Stocks", {
  input: Schema.Void,
  success: Schema.Array(Stock),
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Exchange), (exchange) => exchange.getStocks),
  staleAfter: "1 hour",
}) {}
