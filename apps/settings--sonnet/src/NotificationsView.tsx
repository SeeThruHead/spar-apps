import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const NotificationsPageView = View.make(
  "NotificationsPageView",
  { form: Props.Element },
  (props) => (
    <section>
      <h2>Notifications</h2>
      {props.form}
    </section>
  ),
)

export const NotificationsFormView = View.make(
  "NotificationsFormView",
  {
    comments: Props.Reactive(Schema.Boolean),
    mentions: Props.Reactive(Schema.Boolean),
    weekly: Props.Reactive(Schema.Boolean),
    news: Props.Reactive(Schema.Boolean),
    saving: Props.Reactive(Schema.Boolean),
    status: Props.Reactive(Schema.String),
    onComments: Props.Action,
    onMentions: Props.Action,
    onWeekly: Props.Action,
    onNews: Props.Action,
    onSubmit: Props.Action,
  },
  (props) => (
    <form aria-label="Notifications" onSubmit={Events.prevent(props.onSubmit)}>
      <div class="field">
        <input
          id="notify-comments"
          type="checkbox"
          role="switch"
          checked={props.comments}
          onChange={props.onComments}
        />
        <label for="notify-comments">Comments</label>
      </div>
      <div class="field">
        <input
          id="notify-mentions"
          type="checkbox"
          role="switch"
          checked={props.mentions}
          onChange={props.onMentions}
        />
        <label for="notify-mentions">Mentions</label>
      </div>
      <div class="field">
        <input
          id="notify-weekly"
          type="checkbox"
          role="switch"
          checked={props.weekly}
          onChange={props.onWeekly}
        />
        <label for="notify-weekly">Weekly summary</label>
      </div>
      <div class="field">
        <input
          id="notify-news"
          type="checkbox"
          role="switch"
          checked={props.news}
          onChange={props.onNews}
        />
        <label for="notify-news">Product news</label>
      </div>
      <button type="submit" disabled={props.saving}>
        Save notifications
      </button>
      <p role="status" aria-label="Save status">
        {props.status}
      </p>
    </form>
  ),
)
