import { Schema } from "effect"
import { Props, View } from "spar"

export const PhotosView = View.make(
  "PhotosView",
  {
    total: Props.Reactive(Schema.Finite),
    rows: Props.Element,
  },
  (props) => (
    <main>
      <h1>Photos</h1>
      <p role="status" aria-label="Total likes">
        {props.total}
      </p>
      <ul class="grid" aria-label="Photos">
        {props.rows}
      </ul>
    </main>
  ),
)
