import { Schema } from "effect"
import { Props, View } from "spar"

export const PhotoCardView = View.make(
  "PhotoCardView",
  {
    title: Props.Reactive(Schema.String),
    likes: Props.Reactive(Schema.Finite),
    likesLabel: Props.Reactive(Schema.String),
    buttonLabel: Props.Reactive(Schema.String),
    pressed: Props.Reactive(Schema.String),
    liked: Props.Reactive(Schema.Boolean),
    onLike: Props.Action,
  },
  (props) => (
    <li class="photo">
      <div class="swatch" role="img" aria-label={props.title} />
      <h2>{props.title}</h2>
      <p>
        <span role="status" aria-label={props.likesLabel}>
          {props.likes}
        </span>
      </p>
      <button
        type="button"
        aria-pressed={props.pressed}
        disabled={props.liked}
        onClick={props.onLike}
      >
        {props.buttonLabel}
      </button>
    </li>
  ),
)
