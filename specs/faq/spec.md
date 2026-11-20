# FAQ with search

A help page of frequently asked questions. Everything is kept in the page's memory; there is no server.

## Starting data

Twenty questions in five groups, shown in this order. Each question has an ID, used in links.

### Orders

| ID | Question | Answer |
| --- | --- | --- |
| orders-place | How do I place an order? | Add items to your basket, open the basket and choose Checkout. |
| orders-change | Can I change my order after paying? | Yes, within one hour of paying, from the order page. |
| orders-cancel | How do I cancel an order? | Open the order page and choose Cancel order. Orders that have shipped cannot be cancelled. |
| orders-history | Where can I see my past orders? | Every order you have placed is listed under Account, then Orders. |

### Shipping

| ID | Question | Answer |
| --- | --- | --- |
| shipping-cost | How much does shipping cost? | Shipping is free over €50; below that it costs €4.95. |
| shipping-time | How long does delivery take? | Most parcels arrive within 2 to 4 working days. |
| shipping-abroad | Do you ship abroad? | Yes, we ship to every country in the European Union. |
| shipping-track | How do I track my parcel? | The shipping email holds a tracking link that updates every few hours. |

### Returns

| ID | Question | Answer |
| --- | --- | --- |
| returns-window | How many days do I have to return an item? | You have 30 days from delivery to return an item. |
| returns-free | Are returns free? | Yes, returns are free with the label in your parcel. |
| returns-refund | When will I get my refund? | Refunds reach your account within 5 working days after the return arrives at our warehouse. |
| returns-damaged | What if my item arrived damaged? | Send us a photo within 7 days and we send a replacement at no cost. |

### Payments

| ID | Question | Answer |
| --- | --- | --- |
| payments-methods | Which payment methods do you accept? | We accept cards and bank transfer. |
| payments-invoice | Can I get an invoice? | Every order comes with an invoice, which you can download from the order page. |
| payments-declined | Why was my card declined? | Your bank declined the payment. Try another card or contact your bank. |
| payments-currency | Which currencies can I pay in? | You can pay in euros, pounds and dollars. |

### Account

| ID | Question | Answer |
| --- | --- | --- |
| account-create | Do I need an account to order? | No, you can order as a guest. |
| account-password | How do I reset my password? | Choose Forgot password on the sign-in page and follow the email we send you. |
| account-email | How do I change my email address? | Go to Account, then Settings, and enter the new address. |
| account-delete | How do I delete my account? | Write to support and we delete your account within 30 days. |

## The page

- A heading (level 1) "Frequently asked questions".
- A search field (`role="searchbox"`) with the accessible name "Search questions", empty at start.
- A status element (`role="status"`) with the accessible name "Match count" whose text is
  `Showing N of 20 questions`, where N is the number of questions currently shown. At start it reads
  `Showing 20 of 20 questions`.
- One region (`role="region"`) per group, in the order above, with the group's name as its
  accessible name (for example "Orders"). Each region starts with a heading (level 2) holding the
  group's name, followed by its questions in the order above.
- Each question is an accordion item:
  - A heading (level 3) holding a button whose accessible name is the question text (for example
    "How do I place an order?"). The button has `aria-expanded` set to `true` when the item is open
    and `false` when it is closed.
  - A panel (`role="region"`) whose accessible name is the question text. It is shown only while the
    item is open and is hidden otherwise. It holds the answer text and a link "Link to this
    question" whose address is the page's own address with the search parameter `q` set to the
    question's ID, for example `/?q=returns-free`.
- All items are closed at start.

## Opening and closing

- Clicking a closed item's button opens it. Clicking an open item's button closes it.
- Within one group, at most one item is open: opening an item closes the item that was open in the
  same group. Items in other groups are not affected, so several groups can each have one open item.

## Links to questions

- When the page is loaded with the search parameter `q` set to a question's ID (for example
  `/?q=account-delete`), that question is open and every other question is closed, and the open
  question is scrolled into view.
- When `q` is missing or is not one of the IDs, all questions are closed and the page works as
  normal.
- Following a question's "Link to this question" link changes the address to `/?q=ID` for that
  question, and that question stays open.
- Opening and closing items by clicking their buttons does not change the address.

## Search

- Typing in the search field filters the questions as you type. The search text is trimmed of
  leading and trailing spaces; a question matches when its question text contains the trimmed
  search text, ignoring upper and lower case. Only the question text is searched, never the answer.
- Questions that do not match are hidden. A group with no matching question is hidden entirely,
  including its heading.
- In each shown question's button, every occurrence of the search text is wrapped in a `mark`
  element. The marked text keeps the question's own upper and lower case (searching `how do i`
  marks `How do I`).
- The "Match count" status shows the number of shown questions, for example `Showing 5 of 20
  questions` when searching `order`.
- When no question matches, all groups are hidden, the status reads `Showing 0 of 20 questions`, and
  a paragraph with the text "No questions match your search." is shown. That paragraph is not shown
  otherwise.
- When the trimmed search text is empty, all twenty questions are shown, no text is marked, and the
  status reads `Showing 20 of 20 questions`.
- Searching does not open or close items. An open item that is hidden by a search is still open
  when it is shown again.
- The search text is not put in the address.
