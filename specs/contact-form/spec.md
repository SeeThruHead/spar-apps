# Contact form

A single page with a contact form. The page checks some things itself. Other checks happen on a
pretend server: a call that answers after a delay. There is no real backend. Nothing is saved
between page loads.

## The page

- A heading (level 1) "Contact us".
- A form with the accessible name "Contact" holding, in this order:
  - a text field "Name" (empty at the start),
  - a text field "Email" (empty at the start),
  - a select "Topic" with these options in this order: `Choose a topic`, `General question`,
    `Billing`, `Technical support`. `Choose a topic` is selected at the start and counts as no
    topic,
  - a multi-line text field "Message" (empty at the start),
  - a button "Send".

## Problems

- Each problem is shown as its own alert (`role="alert"`) with exactly the text given below, placed
  next to its field.
- A field with a problem has `aria-invalid="true"`. A field without a problem does not.
- Each time "Send" is pressed, all old problems are cleared first, then the checks run again.
- After a problem, the values the user typed or chose stay in the fields.

## Checks in the page

These run when "Send" is pressed, before anything goes to the server:

| Field | Rule | Problem text |
| --- | --- | --- |
| Name | must not be empty or only spaces | Name is required |
| Email | must contain `@` | Email must contain @ |
| Topic | must not be `Choose a topic` | Choose a topic |
| Message | must be at least 10 characters long after removing spaces at the start and end | Message must be at least 10 characters |

All failing checks show at once. If any check in the page fails, the server is not called.

## The server call

When all checks in the page pass, the page calls `sendMessage` with name, email, topic and message.
It answers after **400 ms**.

While the call is waiting:

- the button's text and accessible name change to "Sending" and the button is disabled,
- the fields keep their values.

The server checks two things:

| Field | Rule | Problem text |
| --- | --- | --- |
| Email | the part after the `@`, compared without regard to case, must not be `blocked.test` or `spam.test` | This email domain is not accepted |
| Message | must not contain `free money` or `click here`, compared without regard to case | This message looks like spam |

- If one or both server checks fail, the answer is a rejection carrying those problems. They are
  shown exactly like the page's own problems (alert next to the field, `aria-invalid="true"`). The
  button goes back to "Send" and is enabled again. Nothing else changes.
- Otherwise the answer is success carrying a reference number. Reference numbers are `REF-1001` for
  the first successful send after the page loads, then `REF-1002`, `REF-1003` and so on. A rejected
  send does not use up a number.

## After a successful send

- The form is no longer shown.
- In its place there is a heading (level 2) "Thank you", a paragraph with the text
  "Your reference number is REF-1001." (with the actual number), and a button "Send another message".
- "Send another message" hides the thank-you and shows the form again with all fields back to their
  starting values and no problems shown.
