import { Effect, Schema } from "effect"
import { Props, View } from "spar"
import { IngredientRowView } from "./Views.tsx"

export const IngredientRow = View.taking(
  { name: Schema.String, amount: Props.Reactive(Schema.String) },
  Effect.fnUntraced(function* ({ name, amount }) {
    return { name, amount }
  }),
)(IngredientRowView)
