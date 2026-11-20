import "./styles.css"
import { Note } from "./Note.ts"
import { NoteServer } from "./server/NoteServer.ts"

export const Root = Note

export const layer = NoteServer.layer
