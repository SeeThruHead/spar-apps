import { Schema } from "effect"
import { Props, View } from "spar"

export const PhotoGridView = View.make(
  "PhotoGridView",
  {
    total: Props.Reactive(Schema.Finite),
    cards: Props.Element,
  },
  (props) => (
    <main class="photo-grid">
      <h1>Photos</h1>
      <p role="status" aria-label="Total likes">
        {props.total}
      </p>
      <ul aria-label="Photos" class="grid">
        {props.cards}
      </ul>
    </main>
  ),
)
