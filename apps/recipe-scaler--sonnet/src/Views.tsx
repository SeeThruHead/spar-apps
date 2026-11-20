import { Schema } from "effect"
import { Props, View } from "spar"

export const ShellView = View.make(
  "ShellView",
  {
    list: Props.Element,
    shopping: Props.Element,
    recipe: Props.Element,
    missing: Props.Element,
  },
  (props) => (
    <div class="app">
      <nav aria-label="Main">
        <a href="/#/">Recipes</a> <a href="/#/shopping">Shopping list</a>
      </nav>
      {props.list}
      {props.shopping}
      {props.recipe}
      {props.missing}
    </div>
  ),
)

export const NotFoundView = View.make("NotFoundView", {}, () => <h1>Recipe not found</h1>)

export const ProblemView = View.make("ProblemView", { text: Schema.String }, (props) => (
  <p role="alert">{props.text}</p>
))

export const RecipeRowView = View.make(
  "RecipeRowView",
  {
    name: Schema.String,
    href: Schema.String,
    servings: Props.Reactive(Schema.String),
  },
  (props) => (
    <li>
      <a href={props.href}>{props.name}</a> <span>{props.servings}</span>
    </li>
  ),
)

export const RecipeListView = View.make(
  "RecipeListView",
  { rows: Props.Element },
  (props) => (
    <section>
      <h1>Recipes</h1>
      <ul aria-label="Recipes">{props.rows}</ul>
    </section>
  ),
)

export const IngredientRowView = View.make(
  "IngredientRowView",
  { name: Schema.String, amount: Props.Reactive(Schema.String) },
  (props) => (
    <tr>
      <td>{props.name}</td>
      <td>{props.amount}</td>
    </tr>
  ),
)

export const RecipePageView = View.make(
  "RecipePageView",
  {
    name: Schema.String,
    original: Schema.String,
    value: Props.Reactive(Schema.String),
    problem: Props.Element,
    onInput: Props.Callback(Schema.String),
    onFewer: Props.Action,
    onMore: Props.Action,
    atMin: Props.Reactive(Schema.Boolean),
    atMax: Props.Reactive(Schema.Boolean),
    rows: Props.Element,
    listed: Props.Reactive(Schema.Boolean),
    onToggle: Props.Action,
  },
  (props) => (
    <section>
      <h1>{props.name}</h1>
      <p>{props.original}</p>
      <p>
        <button type="button" disabled={props.atMin} onClick={props.onFewer}>
          Fewer servings
        </button>{" "}
        <input
          type="number"
          aria-label="Servings"
          value={props.value}
          onInput={(event) => props.onInput(event.currentTarget.value)}
        />{" "}
        <button type="button" disabled={props.atMax} onClick={props.onMore}>
          More servings
        </button>
      </p>
      {props.problem}
      <table aria-label="Ingredients">
        <thead>
          <tr>
            <th scope="col">Ingredient</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>{props.rows}</tbody>
      </table>
      <p>
        <label>
          <input type="checkbox" checked={props.listed} onChange={props.onToggle} /> On shopping
          list
        </label>
      </p>
    </section>
  ),
)

export const ChosenRowView = View.make(
  "ChosenRowView",
  {
    name: Schema.String,
    href: Schema.String,
    text: Props.Reactive(Schema.String),
  },
  (props) => (
    <li>
      <a href={props.href}>{props.name}</a>
      {props.text}
    </li>
  ),
)

export const ShoppingPageView = View.make(
  "ShoppingPageView",
  { empty: Props.Element, filled: Props.Element },
  (props) => (
    <section>
      <h1>Shopping list</h1>
      {props.empty}
      {props.filled}
    </section>
  ),
)

export const NothingChosenView = View.make("NothingChosenView", {}, () => (
  <p>No recipes chosen yet.</p>
))

export const ShoppingFilledView = View.make(
  "ShoppingFilledView",
  { chosen: Props.Element, rows: Props.Element, onClear: Props.Action },
  (props) => (
    <div>
      <ul aria-label="Chosen recipes">{props.chosen}</ul>
      <table aria-label="Shopping list">
        <thead>
          <tr>
            <th scope="col">Ingredient</th>
            <th scope="col">Amount</th>
          </tr>
        </thead>
        <tbody>{props.rows}</tbody>
      </table>
      <p>
        <button type="button" onClick={props.onClear}>
          Clear shopping list
        </button>
      </p>
    </div>
  ),
)
