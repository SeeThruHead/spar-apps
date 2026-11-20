import { Layer } from "effect"
import "./styles.css"
import { ContactPage } from "./ContactPage.tsx"
import { ContactStore, sendReaction } from "./ContactStore.ts"
import { ContactServer } from "./server/ContactServer.ts"

export const Root = ContactPage

export const layer = ContactStore.layer([sendReaction]).pipe(Layer.provide(ContactServer.layer))
