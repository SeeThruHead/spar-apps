export type LapRow = { readonly number: number; readonly text: string }

const pad = (value: number): string => String(value).padStart(2, "0")

export const hundredthsOf = (ms: number): number => Math.floor(Math.max(0, ms) / 10)

export const formatTime = (ms: number): string => {
  const hundredths = hundredthsOf(ms)
  const minutes = Math.floor(hundredths / 6000)
  const seconds = Math.floor(hundredths / 100) % 60
  return `${pad(minutes)}:${pad(seconds)}.${pad(hundredths % 100)}`
}

export const elapsedAt = (
  timing: { readonly accumulated: number; readonly runStartedAt: number | null },
  now: number,
): number =>
  timing.runStartedAt === null
    ? timing.accumulated
    : timing.accumulated + Math.max(0, now - timing.runStartedAt)

export const lapRows = (laps: ReadonlyArray<number>): ReadonlyArray<LapRow> => {
  const hundredths = laps.map(hundredthsOf)
  const shortest = Math.min(...hundredths)
  const longest = Math.max(...hundredths)
  const marked = laps.length > 1 && shortest !== longest
  const fastest = hundredths.indexOf(shortest)
  const slowest = hundredths.indexOf(longest)
  return laps.map((ms, index) => {
    const mark =
      marked && index === fastest
        ? " Fastest"
        : marked && index === slowest
          ? " Slowest"
          : ""
    return { number: index + 1, text: `Lap ${index + 1} ${formatTime(ms)}${mark}` }
  })
}
