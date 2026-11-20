import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const PreferencesView = View.make(
  "PreferencesView",
  {
    status: Props.Reactive(Schema.String),
    lightChecked: Props.Reactive(Schema.Boolean),
    darkChecked: Props.Reactive(Schema.Boolean),
    systemChecked: Props.Reactive(Schema.Boolean),
    compactChecked: Props.Reactive(Schema.Boolean),
    comfortableChecked: Props.Reactive(Schema.Boolean),
    fontSize: Props.Reactive(Schema.String),
    onLight: Props.Action,
    onDark: Props.Action,
    onSystem: Props.Action,
    onCompact: Props.Action,
    onComfortable: Props.Action,
    onFontSize: Props.Callback(Schema.Finite),
    onSubmit: Props.Action,
    onReset: Props.Action,
  },
  (props) => (
    <div>
      <h1>Preferences</h1>
      <form aria-label="Preferences" onSubmit={Events.prevent(props.onSubmit)}>
        <fieldset>
          <legend>Theme</legend>
          <label>
            <input
              type="radio"
              name="theme"
              value="light"
              checked={props.lightChecked}
              onChange={props.onLight}
            />{" "}
            Light
          </label>
          <label>
            <input
              type="radio"
              name="theme"
              value="dark"
              checked={props.darkChecked}
              onChange={props.onDark}
            />{" "}
            Dark
          </label>
          <label>
            <input
              type="radio"
              name="theme"
              value="system"
              checked={props.systemChecked}
              onChange={props.onSystem}
            />{" "}
            System
          </label>
        </fieldset>
        <fieldset>
          <legend>Density</legend>
          <label>
            <input
              type="radio"
              name="density"
              value="compact"
              checked={props.compactChecked}
              onChange={props.onCompact}
            />{" "}
            Compact
          </label>
          <label>
            <input
              type="radio"
              name="density"
              value="comfortable"
              checked={props.comfortableChecked}
              onChange={props.onComfortable}
            />{" "}
            Comfortable
          </label>
        </fieldset>
        <label>
          Font size{" "}
          <input
            type="range"
            aria-label="Font size"
            min="12"
            max="24"
            step="1"
            value={props.fontSize}
            onInput={(event) => props.onFontSize(Number(event.currentTarget.value))}
          />
        </label>
        <button type="button" onClick={props.onReset}>
          Reset to defaults
        </button>
      </form>
      <div role="status" aria-label="Current appearance">
        {props.status}
      </div>
      <ul aria-label="Sample" class="sample">
        <li>Inbox</li>
        <li>Drafts</li>
        <li>Sent</li>
      </ul>
    </div>
  ),
)
