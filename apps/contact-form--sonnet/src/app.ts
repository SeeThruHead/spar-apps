import "./styles.css"
import { ContactPage } from "./ContactPage.tsx"
import { Server } from "./server/Server.ts"

export const Root = ContactPage
export const layer = Server.layer
