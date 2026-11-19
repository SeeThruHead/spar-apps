# Sign-up wizard

A three-step sign-up: account, plan, review. One step shows at a time. The second step is reached
only when the server says the username is free.

## The server

- `available(username)`: answers after 400 ms. `taken`, `admin` and `root` are not available
  (compared in lower case); every other name is.
- `register({ username, email, plan })`: answers after 600 ms with `{ id: "acct-1" }`.

## The page

- A heading (level 1) "Create your account".
- A status element named "Step" with the text `Step 1 of 3`, `Step 2 of 3` or `Step 3 of 3`.

### Step 1, a form named "Account"

- A text field "Username" and a text field "Email", and a button "Continue".
- Username: 3 to 12 characters, only lower-case letters and digits. Otherwise the alert
  "Username must be 3 to 12 lower-case letters or digits".
- Email must contain `@`. Otherwise the alert "Email must contain @".
- With valid input, "Continue" asks the server whether the username is free. While it asks, a status
  element named "Checking" with the text "Checking username" is shown and "Continue" cannot start a
  second check. If the name is taken the wizard stays on step 1 and an alert says
  "USERNAME is taken". If it is free, step 2 shows.

### Step 2, a form named "Plan"

- A radio group named "Plan" with radios "Free", "Team" and "Business". None is chosen at first.
- Buttons "Back" and "Continue". "Continue" with no plan chosen shows the alert "Choose a plan".
- "Back" shows step 1 with the username and email still filled in.

### Step 3, a region named "Review"

- Shows the username, the email and the plan as a description list with the terms "Username",
  "Email" and "Plan".
- Buttons "Back" and "Create account". "Back" shows step 2 with the plan still chosen.
- "Create account" registers. While it runs, a status element named "Creating" with the text
  "Creating your account" is shown, and a second registration cannot start however the button is
  pressed.
- When it is done the wizard is replaced by a heading (level 2) "Welcome, USERNAME" and the text
  "Account acct-1".

## Rules

- Steps cannot be skipped: nothing reaches step 2 without a free username, or step 3 without a plan.
- Editing the username after going back means the check must run again before step 2.
