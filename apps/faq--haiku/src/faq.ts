import { Schema } from "effect"

export const QuestionSchema = Schema.Struct({
  id: Schema.String,
  question: Schema.String,
  answer: Schema.String,
})

export type Question = typeof QuestionSchema.Type

export type Segment = {
  readonly key: string
  readonly text: string
  readonly marked: boolean
}

export const orders: ReadonlyArray<Question> = [
  {
    id: "orders-place",
    question: "How do I place an order?",
    answer: "Add items to your basket, open the basket and choose Checkout.",
  },
  {
    id: "orders-change",
    question: "Can I change my order after paying?",
    answer: "Yes, within one hour of paying, from the order page.",
  },
  {
    id: "orders-cancel",
    question: "How do I cancel an order?",
    answer:
      "Open the order page and choose Cancel order. Orders that have shipped cannot be cancelled.",
  },
  {
    id: "orders-history",
    question: "Where can I see my past orders?",
    answer: "Every order you have placed is listed under Account, then Orders.",
  },
]

export const shipping: ReadonlyArray<Question> = [
  {
    id: "shipping-cost",
    question: "How much does shipping cost?",
    answer: "Shipping is free over €50; below that it costs €4.95.",
  },
  {
    id: "shipping-time",
    question: "How long does delivery take?",
    answer: "Most parcels arrive within 2 to 4 working days.",
  },
  {
    id: "shipping-abroad",
    question: "Do you ship abroad?",
    answer: "Yes, we ship to every country in the European Union.",
  },
  {
    id: "shipping-track",
    question: "How do I track my parcel?",
    answer: "The shipping email holds a tracking link that updates every few hours.",
  },
]

export const returns: ReadonlyArray<Question> = [
  {
    id: "returns-window",
    question: "How many days do I have to return an item?",
    answer: "You have 30 days from delivery to return an item.",
  },
  {
    id: "returns-free",
    question: "Are returns free?",
    answer: "Yes, returns are free with the label in your parcel.",
  },
  {
    id: "returns-refund",
    question: "When will I get my refund?",
    answer:
      "Refunds reach your account within 5 working days after the return arrives at our warehouse.",
  },
  {
    id: "returns-damaged",
    question: "What if my item arrived damaged?",
    answer: "Send us a photo within 7 days and we send a replacement at no cost.",
  },
]

export const payments: ReadonlyArray<Question> = [
  {
    id: "payments-methods",
    question: "Which payment methods do you accept?",
    answer: "We accept cards and bank transfer.",
  },
  {
    id: "payments-invoice",
    question: "Can I get an invoice?",
    answer: "Every order comes with an invoice, which you can download from the order page.",
  },
  {
    id: "payments-declined",
    question: "Why was my card declined?",
    answer: "Your bank declined the payment. Try another card or contact your bank.",
  },
  {
    id: "payments-currency",
    question: "Which currencies can I pay in?",
    answer: "You can pay in euros, pounds and dollars.",
  },
]

export const account: ReadonlyArray<Question> = [
  {
    id: "account-create",
    question: "Do I need an account to order?",
    answer: "No, you can order as a guest.",
  },
  {
    id: "account-password",
    question: "How do I reset my password?",
    answer: "Choose Forgot password on the sign-in page and follow the email we send you.",
  },
  {
    id: "account-email",
    question: "How do I change my email address?",
    answer: "Go to Account, then Settings, and enter the new address.",
  },
  {
    id: "account-delete",
    question: "How do I delete my account?",
    answer: "Write to support and we delete your account within 30 days.",
  },
]

export const questions: ReadonlyArray<Question> = [
  ...orders,
  ...shipping,
  ...returns,
  ...payments,
  ...account,
]

export const TOTAL = questions.length

export const matches = (text: string, term: string): boolean =>
  text.toLowerCase().includes(term.trim().toLowerCase())

export const shownCount = (term: string): number =>
  questions.filter((question) => matches(question.question, term)).length

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

export const segmentsOf = (text: string, term: string): ReadonlyArray<Segment> => {
  const search = term.trim()
  const parts =
    search === "" ? [text] : text.split(new RegExp(`(${escapeRegExp(search)})`, "i"))

  return parts
    .map((part, index) => ({
      key: String(index),
      text: part,
      marked: search !== "" && index % 2 === 1,
    }))
    .filter((segment) => segment.text !== "")
}

export const openIdOf = (id: string | undefined): string | null =>
  questions.find((question) => question.id === id)?.id ?? null
