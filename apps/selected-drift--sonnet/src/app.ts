import { Contacts } from "./Contacts.ts"
import { ContactsStore } from "./ContactsStore.ts"
import "./styles.css"

export const Root = Contacts

export const layer = ContactsStore.layer()
