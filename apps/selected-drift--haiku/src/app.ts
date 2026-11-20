import { ContactsStore } from "./ContactsStore.ts"
import { Contacts } from "./Contacts.ts"
import "./styles.css"

export const Root = Contacts
export const layer = ContactsStore.layer()
