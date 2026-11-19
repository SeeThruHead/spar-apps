export type Note = { text: string; version: number }

let note: Note = { text: '', version: 0 }

export const save = (text: string): Promise<Note> =>
  new Promise((resolve) => {
    setTimeout(() => {
      note = { text, version: note.version + 1 }
      resolve({ ...note })
    }, 700)
  })
