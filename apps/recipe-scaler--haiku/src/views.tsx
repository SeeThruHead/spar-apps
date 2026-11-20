import { Schema } from "effect"
import { Props, View } from "spar"

export const ShellView = View.make(
  "ShellView",
  {
    list: Props.Element,
    recipe: Props.Element,
    shopping: Props.Element,
    missing: Props.Element,
  },
  (props) => (
    <div class="app">
      <nav aria-label="Main">
        <a href="/#/">Recipes</a> <a href="/#/shopping">Shopping list</a>
      </nav>
      {props.list}
      {props.recipe}
      {props.shopping}
      {props.missing}
    </div>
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

export const RecipeRowView = View.make(
  "RecipeRowView",
  {
    id: Schema.String,
    name: Props.Reactive(Schema.String),
    label: Props.Reactive(Schema.String),
  },
  (props) => (
    <li>
      <a href={`/#/recipes/${props.id}`}>{props.name}</a> <span>{props.label}</span>
    </li>
  ),
)

export const RecipePageView = View.make(
  "RecipePageView",
  {
    name: Props.Reactive(Schema.String),
    serves: Props.Reactive(Schema.String),
    shown: Props.Reactive(Schema.String),
    alert: Props.Element,
    atMin: Props.Reactive(Schema.Boolean),
    atMax: Props.Reactive(Schema.Boolean),
    onList: Props.Reactive(Schema.Boolean),
    rows: Props.Element,
    onTyped: Props.Callback(Schema.String),
    onFewer: Props.Action,
    onMore: Props.Action,
    onToggle: Props.Callback(Schema.Boolean),
  },
  (props) => (
    <section>
      <h1>{props.name}</h1>
      <p>{props.serves}</p>
      <div>
        <button type="button" disabled={props.atMin} onClick={props.onFewer}>
          Fewer servings
        </button>{" "}
        <input
          type="number"
          role="spinbutton"
          aria-label="Servings"
          min="1"
          max="24"
          value={props.shown}
          onInput={(event) => props.onTyped(event.currentTarget.value)}
        />{" "}
        <button type="button" disabled={props.atMax} onClick={props.onMore}>
          More servings
        </button>
      </div>
      {props.alert}
      <p>
        <label>
          <input
            type="checkbox"
            checked={props.onList}
            onChange={(event) => props.onToggle(event.currentTarget.checked)}
          />{" "}
          On shopping list
        </label>
      </p>
      <table aria-label="Ingredients">
        <thead>
          <tr>
            <th>Ingredient</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>{props.rows}</tbody>
      </table>
    </section>
  ),
)

export const IngredientRowView = View.make(
  "IngredientRowView",
  {
    name: Props.Reactive(Schema.String),
    amount: Props.Reactive(Schema.String),
  },
  (props) => (
    <tr>
      <td>{props.name}</td>
      <td>{props.amount}</td>
    </tr>
  ),
)

export const ServingsAlertView = View.make(
  "ServingsAlertView",
  { message: Schema.String },
  (props) => <p role="alert">{props.message}</p>,
)

export const MissingView = View.make(
  "MissingView",
  { title: Schema.String },
  (props) => <h1>{props.title}</h1>,
)

export const NoticeView = View.make(
  "NoticeView",
  { text: Schema.String },
  (props) => <p>{props.text}</p>,
)

export const ShoppingView = View.make(
  "ShoppingView",
  {
    none: Props.Element,
    chosen: Props.Element,
  },
  (props) => (
    <section>
      <h1>Shopping list</h1>
      {props.none}
      {props.chosen}
    </section>
  ),
)

export const ChosenView = View.make(
  "ChosenView",
  {
    chosen: Props.Element,
    totals: Props.Element,
    onClear: Props.Action,
  },
  (props) => (
    <div>
      <ul aria-label="Chosen recipes">{props.chosen}</ul>
      <table aria-label="Shopping list">
        <thead>
          <tr>
            <th>Ingredient</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>{props.totals}</tbody>
      </table>
      <button type="button" onClick={props.onClear}>
        Clear shopping list
      </button>
    </div>
  ),
)

export const ChosenRowView = View.make(
  "ChosenRowView",
  {
    href: Schema.String,
    name: Props.Reactive(Schema.String),
    rest: Props.Reactive(Schema.String),
  },
  (props) => (
    <li>
      <a href={props.href}>{props.name}</a>
      {props.rest}
    </li>
  ),
)

export const TotalRowView = View.make(
  "TotalRowView",
  {
    name: Props.Reactive(Schema.String),
    amount: Props.Reactive(Schema.String),
  },
  (props) => (
    <tr>
      <td>{props.name}</td>
      <td>{props.amount}</td>
    </tr>
  ),
)
