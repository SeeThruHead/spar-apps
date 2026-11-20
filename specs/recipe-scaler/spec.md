# Recipe scaler

A small cookbook. Each recipe has a servings control that scales every ingredient amount. Recipes
can be put on a shopping list, which adds up the same ingredient across the chosen recipes. There
is no server. The servings chosen for each recipe and the set of recipes on the shopping list are
kept in the browser's storage and survive a page reload.

## Addresses

The app has three screens, chosen by the hash part of the address:

| Address | Screen |
| --- | --- |
| `/` (no hash, or `#/`) | Recipe list |
| `/#/recipes/ID` | One recipe, where ID is the recipe's id from the table below |
| `/#/shopping` | Shopping list |

Loading any of these addresses directly shows that screen. The browser's back and forward buttons
move between screens. A recipe address with an unknown ID shows a heading (level 1)
"Recipe not found" and nothing else besides the navigation.

Every screen starts with a navigation landmark with the accessible name "Main" holding two links:
"Recipes" (to `/#/`) and "Shopping list" (to `/#/shopping`).

## Starting data

Three recipes, in this order. "Serves" is the recipe's original number of servings.

**Pancakes** — id `pancakes`, serves 4

| Ingredient | Amount |
| --- | --- |
| Flour | 250 g |
| Milk | 500 ml |
| Eggs | 2 |
| Butter | 50 g |
| Sugar | 25 g |

**Bread** — id `bread`, serves 8

| Ingredient | Amount |
| --- | --- |
| Flour | 500 g |
| Water | 350 ml |
| Salt | 10 g |
| Yeast | 7 g |

**Tomato soup** — id `tomato-soup`, serves 4

| Ingredient | Amount |
| --- | --- |
| Tomatoes | 800 g |
| Onion | 1 |
| Stock | 750 ml |
| Butter | 30 g |
| Salt | 5 g |

Amounts are stored in grams (`g`), millilitres (`ml`) or as a plain count (no unit, such as Eggs
and Onion). Ingredients with the same name are the same ingredient and always use the same kind of
unit.

Initially every recipe is at its original servings and no recipe is on the shopping list.

## Amounts and units

For a recipe at S servings with an original of O servings, an ingredient whose stored amount is A
has the exact amount A × S ÷ O.

An exact amount is shown like this:

- Grams: round to the nearest whole number (halves round up). If the rounded number is 1000 or
  more, divide it by 1000 and show it in `kg` instead, rounded to at most 2 decimal places.
  Otherwise show it in `g`.
- Millilitres: the same, with `ml` and `l`.
- Counts: round to at most 2 decimal places, no unit.

Numbers use a `.` as the decimal point, have no thousands separator and no trailing zeros after the
point (and no point when the number is whole). The number and the unit are separated by one space.
Examples: `250 g`, `63 g`, `1 kg`, `1.5 kg`, `750 ml`, `1.25 l`, `2`, `0.5`.

## Recipe list (`/`)

- A heading (level 1) "Recipes".
- A list with the accessible name "Recipes" with one item per recipe, in the order above. Each item
  holds a link whose name is the recipe's name (to `/#/recipes/ID`) and the text
  "Servings: N", where N is the recipe's current servings (for example "Servings: 4").

## Recipe screen (`/#/recipes/ID`)

- A heading (level 1) with the recipe's name, for example "Pancakes".
- The text "Original recipe serves O", for example "Original recipe serves 4".
- A number field (`role="spinbutton"`) with the accessible name "Servings", holding the current
  servings.
- A button "Fewer servings" that lowers the servings by 1, disabled when the servings are 1.
- A button "More servings" that raises the servings by 1, disabled when the servings are 24.
- A table with the accessible name "Ingredients". Its header cells are "Ingredient" and "Amount".
  Below the header there is one row per ingredient, in the recipe's order. Each such row has two
  ordinary data cells (not row headers): the ingredient's name and its amount at the current
  servings, formatted as described above.
- A checkbox with the accessible name "On shopping list", checked when the recipe is on the
  shopping list. Checking it puts the recipe on the list; unchecking takes it off.

### Typing servings

Servings must be a whole number from 1 to 24. Amounts update while the user types:

- When the field holds a valid number, that becomes the recipe's servings at once and the amounts
  change.
- When the field holds anything else (empty, `0`, `25`, `2.5`, …) an alert (`role="alert"`) shows
  "Servings must be a whole number from 1 to 24", and the recipe keeps its last valid servings:
  the amounts, the recipe list and the shopping list all keep using that value. The alert goes
  away as soon as the field holds a valid number again.
- "Fewer servings" and "More servings" always step from the last valid servings and put the new
  value in the field, which removes the alert.

Each recipe has its own servings; changing one recipe does not change another.

## Shopping list (`/#/shopping`)

- A heading (level 1) "Shopping list".
- When no recipe is on the list: the text "No recipes chosen yet." and nothing else below the
  heading.
- Otherwise:
  - A list with the accessible name "Chosen recipes", one item per chosen recipe, in the recipe
    order above (not the order they were chosen). Each item's text is "NAME: N servings" (or
    "NAME: 1 serving" when N is 1), where N is the recipe's current servings, for example
    "Pancakes: 8 servings". NAME is a link to that recipe.
  - A table with the accessible name "Shopping list". Its header cells are "Ingredient" and
    "Amount". One row per distinct ingredient name among the chosen recipes, sorted
    alphabetically by name. Each row has two ordinary data cells: the name and the total amount.
  - The total amount of an ingredient is the sum of its exact amounts (A × S ÷ O, using each
    recipe's current servings) over all chosen recipes that use it. The sum is then shown with
    the rules in "Amounts and units".
  - A button "Clear shopping list" that takes every recipe off the list (their servings are kept).
    The screen then shows "No recipes chosen yet.".

## Keeping state

The servings of each recipe (only valid values) and which recipes are on the shopping list are
saved in the browser's storage whenever they change, and are restored when the page loads.
