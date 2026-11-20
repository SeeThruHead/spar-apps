import { compose, withProps } from "spar"
import { CityWeather } from "./CityWeather.tsx"

export const Page = compose(withProps({}))(() => (
  <main>
    <h1>City weather</h1>
    <CityWeather city="Oslo" />
    <CityWeather city="Lisbon" />
    <CityWeather city="Tokyo" />
  </main>
))
