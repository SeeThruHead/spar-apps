import "./styles.css"
import { Layer } from "effect"
import { Poll } from "./PollPage.ts"
import { PollStore, castsVote, remembersVote } from "./PollStore.ts"
import { Server } from "./server/Server.ts"

export const Root = Poll

export const layer = Layer.provideMerge(PollStore.layer([castsVote, remembersVote]), Server.layer)
