import { expect, test } from "@playwright/test"

type Watched = {
  readonly serverNodes: number
  readonly keptNodes: number
  readonly removedNodes: number
  readonly textChanges: number
  readonly changes: ReadonlyArray<string>
  readonly text: string
}

const squash = (text: string): string => text.replace(/\s+/g, " ").trim()

test("the page the server drew is the page the browser takes over", async ({ browser, page }, info) => {
  const plain = await browser.newContext({ javaScriptEnabled: false })
  const asSent = await plain.newPage()

  await asSent.goto("/")

  const serverText = squash((await asSent.locator("#root").textContent()) ?? "")

  await plain.close()

  await page.addInitScript(() => {
    const begin = () => {
      const root = document.getElementById("root")
      if (root === null) return

      const nodes = Array.from(root.querySelectorAll("*"))
      const countsNow = (): {
        readonly removed: number
        readonly text: number
        readonly changes: ReadonlyArray<string>
      } => Reflect.get(window, "__corpusCounts") ?? { removed: 0, text: 0, changes: [] }
      const observer = new MutationObserver((records) => {
        const before = countsNow()
        const changed = records
          .filter((record) => record.type === "characterData")
          .map((record) => ({ was: record.oldValue ?? "", now: record.target.nodeValue ?? "" }))
          .filter((change) => change.was !== change.now)

        Reflect.set(window, "__corpusCounts", {
          removed: before.removed + records.reduce((sum, record) => sum + record.removedNodes.length, 0),
          text: before.text + changed.length,
          changes: [...before.changes, ...changed.map((change) => `${change.was} -> ${change.now}`)].slice(0, 12),
        })
      })

      observer.observe(root, { subtree: true, childList: true, characterData: true, characterDataOldValue: true })
      Reflect.set(window, "__corpusHydration", { nodes, observer })
    }

    document.addEventListener("readystatechange", () => {
      if (document.readyState === "interactive") begin()
    })
  })
  await page.goto("/")
  await page.waitForSelector("#root[data-hydrated]", { timeout: 10_000 })
  await page.waitForTimeout(500)

  const watched: Watched = await page.evaluate(() => {
    const kept: { readonly nodes: ReadonlyArray<Element>; readonly observer: MutationObserver } =
      Reflect.get(window, "__corpusHydration")
    const counts: { readonly removed: number; readonly text: number; readonly changes: ReadonlyArray<string> } =
      Reflect.get(window, "__corpusCounts") ?? { removed: 0, text: 0, changes: [] }

    kept.observer.disconnect()

    return {
      serverNodes: kept.nodes.length,
      keptNodes: kept.nodes.filter((node) => node.isConnected).length,
      removedNodes: counts.removed,
      textChanges: counts.text,
      changes: counts.changes,
      text: document.getElementById("root")?.textContent ?? "",
    }
  })

  await info.attach("ssr", {
    contentType: "application/json",
    body: JSON.stringify({ ...watched, text: undefined, serverText: serverText.slice(0, 400), clientText: squash(watched.text).slice(0, 400) }),
  })

  expect(serverText.length, "the server sent a page with text in it").toBeGreaterThan(0)
  expect(squash(watched.text), "the text after taking over equals the text the server sent").toBe(serverText)
  expect(watched.keptNodes, "every element the server sent is still in the page").toBe(watched.serverNodes)
  expect(watched.removedNodes, "taking over removed no nodes").toBe(0)
  expect(watched.textChanges, "taking over changed no text").toBe(0)
})
