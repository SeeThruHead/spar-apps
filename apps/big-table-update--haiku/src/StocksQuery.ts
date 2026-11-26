import { Effect, Schema } from "effect"
import { Query } from "spar"
import { StockServer } from "./server/StockServer.ts"
import { Stock, StocksUnavailable } from "./stocks.ts"

export class StocksQuery extends Query.Tag<StocksQuery>()("ticker/Stocks", {
  input: Schema.Void,
  success: Schema.Array(Stock),
  failure: StocksUnavailable,
  load: () =>
    Effect.flatMap(Effect.service(StockServer), (server) =>
      Effect.map(server.getStocks, (listed) =>
        listed.map((listing) => ({ ...listing, price: listing.startPrice })),
      ),
    ),
  staleAfter: "1000 hours",
}) {}
