import { Schema } from "effect"

export const Question = Schema.Struct({
  id: Schema.String,
  group: Schema.String,
  question: Schema.String,
  answer: Schema.String,
})

export type Question = typeof Question.Type

export const groups: ReadonlyArray<string> = ["Orders", "Shipping", "Returns", "Payments", "Account"]

export const questions: ReadonlyArray<Question> = [
  {
    id: "orders-place",
    group: "Orders",
    question: "How do I place an order?",
    answer: "Add items to your basket, open the basket and choose Checkout.",
  },
  {
    id: "orders-change",
    group: "Orders",
    question: "Can I change my order after paying?",
    answer: "Yes, within one hour of paying, from the order page.",
  },
  {
    id: "orders-cancel",
    group: "Orders",
    question: "How do I cancel an order?",
    answer:
      "Open the order page and choose Cancel order. Orders that have shipped cannot be cancelled.",
  },
  {
    id: "orders-history",
    group: "Orders",
    question: "Where can I see my past orders?",
    answer: "Every order you have placed is listed under Account, then Orders.",
  },
  {
    id: "shipping-cost",
    group: "Shipping",
    question: "How much does shipping cost?",
    answer: "Shipping is free over €50; below that it costs €4.95.",
  },
  {
    id: "shipping-time",
    group: "Shipping",
    question: "How long does delivery take?",
    answer: "Most parcels arrive within 2 to 4 working days.",
  },
  {
    id: "shipping-abroad",
    group: "Shipping",
    question: "Do you ship abroad?",
    answer: "Yes, we ship to every country in the European Union.",
  },
  {
    id: "shipping-track",
    group: "Shipping",
    question: "How do I track my parcel?",
    answer: "The shipping email holds a tracking link that updates every few hours.",
  },
  {
    id: "returns-window",
    group: "Returns",
    question: "How many days do I have to return an item?",
    answer: "You have 30 days from delivery to return an item.",
  },
  {
    id: "returns-free",
    group: "Returns",
    question: "Are returns free?",
    answer: "Yes, returns are free with the label in your parcel.",
  },
  {
    id: "returns-refund",
    group: "Returns",
    question: "When will I get my refund?",
    answer:
      "Refunds reach your account within 5 working days after the return arrives at our warehouse.",
  },
  {
    id: "returns-damaged",
    group: "Returns",
    question: "What if my item arrived damaged?",
    answer: "Send us a photo within 7 days and we send a replacement at no cost.",
  },
  {
    id: "payments-methods",
    group: "Payments",
    question: "Which payment methods do you accept?",
    answer: "We accept cards and bank transfer.",
  },
  {
    id: "payments-invoice",
    group: "Payments",
    question: "Can I get an invoice?",
    answer: "Every order comes with an invoice, which you can download from the order page.",
  },
  {
    id: "payments-declined",
    group: "Payments",
    question: "Why was my card declined?",
    answer: "Your bank declined the payment. Try another card or contact your bank.",
  },
  {
    id: "payments-currency",
    group: "Payments",
    question: "Which currencies can I pay in?",
    answer: "You can pay in euros, pounds and dollars.",
  },
  {
    id: "account-create",
    group: "Account",
    question: "Do I need an account to order?",
    answer: "No, you can order as a guest.",
  },
  {
    id: "account-password",
    group: "Account",
    question: "How do I reset my password?",
    answer: "Choose Forgot password on the sign-in page and follow the email we send you.",
  },
  {
    id: "account-email",
    group: "Account",
    question: "How do I change my email address?",
    answer: "Go to Account, then Settings, and enter the new address.",
  },
  {
    id: "account-delete",
    group: "Account",
    question: "How do I delete my account?",
    answer: "Write to support and we delete your account within 30 days.",
  },
]

export const total = questions.length

export const isQuestionId = (id: string): boolean => questions.some((item) => item.id === id)

export const groupOf = (id: string): string | undefined =>
  questions.find((item) => item.id === id)?.group

export const matching = (search: string): ReadonlyArray<Question> => {
  const term = search.trim().toLowerCase()

  return questions.filter((item) => item.question.toLowerCase().includes(term))
}
