import { Router } from "spar"

export const home = Router.route("/")

export const settingsRoute = Router.route("/settings")

export const securityRoute = Router.route("/settings/security")

export const profileRoute = Router.route("/settings/profile")

export const notificationsRoute = Router.route("/settings/notifications")

export const sessionsRoute = Router.route("/settings/security/sessions")
