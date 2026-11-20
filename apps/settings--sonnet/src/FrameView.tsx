import { Schema } from "effect"
import { Events, Props, Router, View } from "spar"

export const FrameView = View.make(
  "FrameView",
  {
    signedIn: Props.Reactive(Schema.String),
    profileItem: Props.Element,
    notificationsItem: Props.Element,
    sessionsItem: Props.Element,
    page: Props.Element,
    dialog: Props.Element,
  },
  (props) => (
    <div class="settings">
      <h1>Settings</h1>
      <p>{props.signedIn}</p>
      <div class="layout">
        <nav aria-label="Settings">
          <ul>
            {props.profileItem}
            {props.notificationsItem}
            {props.sessionsItem}
          </ul>
        </nav>
        <main>{props.page}</main>
      </div>
      {props.dialog}
    </div>
  ),
)

export const NavItemView = View.make(
  "NavItemView",
  { current: Props.Element, other: Props.Element },
  (props) => (
    <li>
      {props.current}
      {props.other}
    </li>
  ),
)

export const CurrentLinkView = View.make(
  "CurrentLinkView",
  { link: Router.Link, label: Schema.String, onClick: Props.Action },
  (props) => (
    <a href={props.link.href} aria-current="page" onClick={Events.prevent(props.onClick)}>
      {props.label}
    </a>
  ),
)

export const OtherLinkView = View.make(
  "OtherLinkView",
  { link: Router.Link, label: Schema.String, onClick: Props.Action },
  (props) => (
    <a href={props.link.href} onClick={Events.prevent(props.onClick)}>
      {props.label}
    </a>
  ),
)

export const LeaveContentView = View.make(
  "LeaveContentView",
  { onLeave: Props.Action, onStay: Props.Action },
  (props) => (
    <div class="dialog-body">
      <p>You have unsaved changes. Leave this page?</p>
      <button type="button" onClick={props.onLeave}>
        Leave
      </button>
      <button type="button" onClick={props.onStay}>
        Stay
      </button>
    </div>
  ),
)

export const NotFoundView = View.make("NotFoundView", {}, () => (
  <section>
    <h2>Not found</h2>
    <p>There is no settings page here.</p>
  </section>
))

export const RedirectView = View.make("RedirectView", {}, () => <p>Redirecting</p>)
