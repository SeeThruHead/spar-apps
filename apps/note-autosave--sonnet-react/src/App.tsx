import { useEffect, useRef, useState } from 'react'
import { QueryClient, QueryClientProvider, useMutation } from '@tanstack/react-query'
import { save, type Note } from './server'
import './styles.css'

const client = new QueryClient()

const NoteEditor = () => {
  const [text, setText] = useState('')
  const [lastSent, setLastSent] = useState('')
  const [inflight, setInflight] = useState(0)
  const [server, setServer] = useState<Note>({ text: '', version: 0 })
  const [saved, setSaved] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const textRef = useRef('')

  const mutation = useMutation({
    mutationFn: (t: string) => save(t),
    onSuccess: (note, sent) => {
      setServer(note)
      setSaved(true)
      setInflight((n) => n - 1)
      // show the saved note only if nothing was typed meanwhile
      if (textRef.current === sent) setText(note.text)
    },
    onError: () => setInflight((n) => n - 1),
  })

  const onChange = (value: string) => {
    setText(value)
    textRef.current = value
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setLastSent(value)
      setInflight((n) => n + 1)
      mutation.mutate(value)
    }, 400)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  let status: string
  if (text !== lastSent) status = 'Unsaved changes'
  else if (inflight > 0) status = 'Saving'
  else if (!saved) status = 'Nothing to save'
  else status = `Saved, version ${server.version}`

  return (
    <main>
      <h1>Note</h1>
      <textarea
        aria-label="Note text"
        value={text}
        onChange={(e) => onChange(e.target.value)}
      />
      <p role="status" aria-label="Save state">{status}</p>
      <section aria-label="Server copy">
        <p>{server.text}</p>
        <span role="status" aria-label="Server version">{server.version}</span>
      </section>
    </main>
  )
}

export const App = () => (
  <QueryClientProvider client={client}>
    <NoteEditor />
  </QueryClientProvider>
)
