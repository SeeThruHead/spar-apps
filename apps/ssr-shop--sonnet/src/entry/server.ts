import { Effect, Stream } from "effect"
import { Server } from "spar"
import { Root, layerServer } from "../app.ts"

const dist = new URL("../../dist/", import.meta.url).pathname

const open = [
  "<!doctype html>",
  '<html lang="en">',
  '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="corpus-ssr" content=""><title>App</title></head>',
  '<body><div id="root">',
].join("")

const end = '<script type="module" src="/client.js"></script></body></html>'

const page = (url: string): Response =>
  new Response(
    Stream.toReadableStream(
      Stream.encodeText(Server.renderToStream(Root, { layer: layerServer(url), open, close: "</div>", end })),
    ),
    { headers: { "content-type": "text/html; charset=utf-8" } },
  )

const answer = (request: Request): Response => {
  const address = new URL(request.url)
  if (address.pathname === "/client.js") return new Response(Bun.file(`${dist}client.js`))

  return page(`${address.pathname}${address.search}`)
}

const server = Bun.serve({ port: Number(Bun.env["PORT"] ?? 0), hostname: "127.0.0.1", fetch: answer })

Effect.runSync(Effect.log(`listening on ${server.port}`))
