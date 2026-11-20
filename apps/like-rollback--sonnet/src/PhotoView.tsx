import { Schema } from "effect"
import { Props, View } from "spar"

export const PhotoView = View.make(
  "PhotoView",
  {
    title: Props.Reactive(Schema.String),
    imageName: Props.Reactive(Schema.String),
    likesName: Props.Reactive(Schema.String),
    buttonName: Props.Reactive(Schema.String),
    likes: Props.Reactive(Schema.Finite),
    pressed: Props.Reactive(Schema.String),
    disabled: Props.Reactive(Schema.Boolean),
    onLike: Props.Action,
  },
  (props) => (
    <li class="photo">
      <div class="picture" role="img" aria-label={props.imageName}></div>
      <h2>{props.title}</h2>
      <p role="status" aria-label={props.likesName}>
        {props.likes}
      </p>
      <button
        type="button"
        aria-label={props.buttonName}
        aria-pressed={props.pressed}
        disabled={props.disabled}
        onClick={props.onLike}
      >
        Like
      </button>
    </li>
  ),
)
