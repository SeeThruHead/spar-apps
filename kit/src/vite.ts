import { sparJsx } from "spar/transform/vite"
import { defineConfig } from "vite"

export const config = defineConfig({
  plugins: [sparJsx],
  oxc: { jsx: { runtime: "automatic", importSource: "spar" } },
  build: { rollupOptions: { input: ["index.html", "verify.html"] } },
})
