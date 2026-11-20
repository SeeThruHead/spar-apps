import { View } from "spar"

export const AlertView = View.make("AlertView", {}, () => (
  <p role="alert" class="alert">
    You have already voted. Only your first vote counts.
  </p>
))
