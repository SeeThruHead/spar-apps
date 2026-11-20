const pad = (value: number): string => String(value).padStart(2, "0")

export const formatTime = (milliseconds: number): string => {
  const hundredths = Math.floor(Math.max(0, milliseconds) / 10)
  const minutes = Math.floor(hundredths / 6000)
  const seconds = Math.floor(hundredths / 100) % 60
  return `${pad(minutes)}:${pad(seconds)}.${pad(hundredths % 100)}`
}
