import { Schema } from "effect"
import { Query } from "spar"
import { getStocks } from "./server/market.ts"
import { Stock } from "./stocks.ts"

export class StocksQuery extends Query.Tag<StocksQuery>()("ticker/Stocks", {
  input: Schema.Void,
  success: Schema.Array(Stock),
  failure: Schema.String,
  load: () => getStocks,
  staleAfter: "1 hour",
}) {}
