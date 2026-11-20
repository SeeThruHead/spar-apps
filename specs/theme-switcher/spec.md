# Theme and layout preferences

A single preferences page. The user picks a theme, a density and a font size. The whole page
changes the moment a control changes, with no save button. The choices are kept on the device, so
they come back after the page is reloaded. There is no server.

## Defaults

| Preference | Default | Allowed values |
| --- | --- | --- |
| Theme | `system` | `light`, `dark`, `system` |
| Density | `comfortable` | `compact`, `comfortable` |
| Font size | `16` | whole numbers from `12` to `24` |

## The page

- A heading (level 1) "Preferences".
- A form with the accessible name "Preferences". It has no submit button, and pressing Enter inside
  it must not reload the page or change anything. It holds, in this order:
  - A group of radio buttons named "Theme" (a fieldset with the legend "Theme") with three radio
    buttons named "Light", "Dark" and "System".
  - A group of radio buttons named "Density" (a fieldset with the legend "Density") with two radio
    buttons named "Compact" and "Comfortable".
  - A slider (a range input) named "Font size", with minimum `12`, maximum `24` and step `1`. Its
    value is the font size. The arrow keys move it by 1, Home goes to 12 and End goes to 24.
  - A button "Reset to defaults" (it must not submit the form).
- A status element (`role="status"`) named "Current appearance" whose text describes what is in
  effect right now, in the form `THEME, DENSITY, SIZE px`:
  - THEME is `Light` or `Dark` when that theme is picked. When System is picked, it is
    `System (light)` or `System (dark)`, depending on what the system currently prefers.
  - DENSITY is `Compact` or `Comfortable`.
  - SIZE is the font size.
  - With the defaults on a light system the text is exactly `System (light), Comfortable, 16 px`.
- A list named "Sample" (`aria-label="Sample"`) with three items, in this order: "Inbox",
  "Drafts", "Sent".

The controls always show the preferences that are in effect: one Theme radio is checked, one Density
radio is checked, and the slider sits at the font size.

## How the page follows the preferences

All of this happens as soon as a control changes. For the slider, the page updates on every
movement, not just when the slider is released.

### Theme

- The theme in effect is `light` or `dark`. With Light or Dark picked, it is that theme. With
  System picked, it is whatever the system currently prefers (the `prefers-color-scheme` media
  feature). When nothing is preferred, it is `light`.
- While System is picked and the system preference changes, the page follows straight away,
  without a reload. While Light or Dark is picked, changes to the system preference do nothing.
- The `<html>` element has the attribute `data-theme` set to the theme in effect (`light` or
  `dark`).
- The `<body>` element's background color and text color are:

| Theme in effect | Background | Text |
| --- | --- | --- |
| light | `#ffffff` | `#1a1a1a` |
| dark | `#121212` | `#eeeeee` |

### Density

- The `<html>` element has the attribute `data-density` set to `compact` or `comfortable`.
- Each item of the "Sample" list has top and bottom padding of `4px` when compact and `12px` when
  comfortable.

### Font size

- The `<html>` element's font size is the chosen size in pixels (for example `16px`).
- Each item of the "Sample" list has the same font size as the `<html>` element.

## Reset

"Reset to defaults" sets all three preferences back to the defaults, the page follows at once, and
the defaults are stored as described below.

## Keeping the choice on the device

- The preferences are stored in the browser's local storage under the key `preferences`, as JSON
  with exactly these three fields, for example `{"theme":"dark","density":"compact","fontSize":20}`.
  `fontSize` is a number.
- The stored value is written every time a preference changes, including on reset.
- When the page loads, it reads that key and uses the stored preferences straight away. Each field
  is checked on its own: a field that is missing or not allowed (see the table of defaults) is
  replaced by its default, and the other fields are still used. If the key is missing or is not
  valid JSON, all defaults are used.
