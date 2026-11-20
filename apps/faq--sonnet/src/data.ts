import { Schema } from "effect"

export const Question = Schema.Struct({
  id: Schema.String,
  question: Schema.String,
  answer: Schema.String,
})

export type Question = typeof Question.Type

export const Group = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  questions: Schema.Array(Question),
})

export type Group = typeof Group.Type

const ask = (id: string, question: string, answer: string): Question => ({ id, question, answer })

export const groups: ReadonlyArray<Group> = [
  {
    id: "orders",
    name: "Orders",
    questions: [
      ask(
        "orders-place",
        "How do I place an order?",
        "Add items to your basket, open the basket and choose Checkout.",
      ),
      ask(
        "orders-change",
        "Can I change my order after paying?",
        "Yes, within one hour of paying, from the order page.",
      ),
      ask(
        "orders-cancel",
        "How do I cancel an order?",
        "Open the order page and choose Cancel order. Orders that have shipped cannot be cancelled.",
      ),
      ask(
        "orders-history",
        "Where can I see my past orders?",
        "Every order you have placed is listed under Account, then Orders.",
      ),
    ],
  },
  {
    id: "shipping",
    name: "Shipping",
    questions: [
      ask(
        "shipping-cost",
        "How much does shipping cost?",
        "Shipping is free over €50; below that it costs €4.95.",
      ),
      ask(
        "shipping-time",
        "How long does delivery take?",
        "Most parcels arrive within 2 to 4 working days.",
      ),
      ask(
        "shipping-abroad",
        "Do you ship abroad?",
        "Yes, we ship to every country in the European Union.",
      ),
      ask(
        "shipping-track",
        "How do I track my parcel?",
        "The shipping email holds a tracking link that updates every few hours.",
      ),
    ],
  },
  {
    id: "returns",
    name: "Returns",
    questions: [
      ask(
        "returns-window",
        "How many days do I have to return an item?",
        "You have 30 days from delivery to return an item.",
      ),
      ask(
        "returns-free",
        "Are returns free?",
        "Yes, returns are free with the label in your parcel.",
      ),
      ask(
        "returns-refund",
        "When will I get my refund?",
        "Refunds reach your account within 5 working days after the return arrives at our warehouse.",
      ),
      ask(
        "returns-damaged",
        "What if my item arrived damaged?",
        "Send us a photo within 7 days and we send a replacement at no cost.",
      ),
    ],
  },
  {
    id: "payments",
    name: "Payments",
    questions: [
      ask(
        "payments-methods",
        "Which payment methods do you accept?",
        "We accept cards and bank transfer.",
      ),
      ask(
        "payments-invoice",
        "Can I get an invoice?",
        "Every order comes with an invoice, which you can download from the order page.",
      ),
      ask(
        "payments-declined",
        "Why was my card declined?",
        "Your bank declined the payment. Try another card or contact your bank.",
      ),
      ask(
        "payments-currency",
        "Which currencies can I pay in?",
        "You can pay in euros, pounds and dollars.",
      ),
    ],
  },
  {
    id: "account",
    name: "Account",
    questions: [
      ask("account-create", "Do I need an account to order?", "No, you can order as a guest."),
      ask(
        "account-password",
        "How do I reset my password?",
        "Choose Forgot password on the sign-in page and follow the email we send you.",
      ),
      ask(
        "account-email",
        "How do I change my email address?",
        "Go to Account, then Settings, and enter the new address.",
      ),
      ask(
        "account-delete",
        "How do I delete my account?",
        "Write to support and we delete your account within 30 days.",
      ),
    ],
  },
]

export const allQuestions: ReadonlyArray<Question> = groups.flatMap((group) => group.questions)

export const matches = (question: string, term: string): boolean =>
  term === "" || question.toLowerCase().includes(term.toLowerCase())

export const Row = Schema.Struct({
  index: Schema.Int,
  before: Schema.String,
  hit: Schema.String,
})

export type Row = typeof Row.Type

export type Split = {
  readonly rows: ReadonlyArray<Row>
  readonly tail: string
}

const splitFrom = (text: string, term: string, index: number): Split => {
  const at = term === "" ? -1 : text.toLowerCase().indexOf(term.toLowerCase())

  if (at < 0) return { rows: [], tail: text }

  const rest = splitFrom(text.slice(at + term.length), term, index + 1)

  return {
    rows: [{ index, before: text.slice(0, at), hit: text.slice(at, at + term.length) }, ...rest.rows],
    tail: rest.tail,
  }
}

export const split = (text: string, term: string): Split => splitFrom(text, term, 0)
