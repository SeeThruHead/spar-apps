import { useState } from "react";
import type { FormEvent } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { listOrders, placeOrder } from "./server/orders";
import type { Line } from "./server/orders";
import "./styles.css";

const client = new QueryClient();

const initial: Line[] = [
  { name: "Notebook", price: 12, quantity: 1 },
  { name: "Pen", price: 3, quantity: 2 },
];

const Shop = () => {
  const qc = useQueryClient();
  const [lines, setLines] = useState<Line[]>(initial);
  const [email, setEmail] = useState("");
  const [alert, setAlert] = useState("");
  const [state, setState] = useState("");

  const orders = useQuery({ queryKey: ["orders"], queryFn: listOrders });

  const mutation = useMutation({
    mutationFn: placeOrder,
    onSuccess: (res) => {
      setState(`Order ${res.number} placed`);
      setLines([]);
      void qc.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  const total = lines.reduce((s, l) => s + l.price * l.quantity, 0);

  const change = (name: string, d: number) =>
    setLines((ls) =>
      ls
        .map((l) => (l.name === name ? { ...l, quantity: l.quantity + d } : l))
        .filter((l) => l.quantity > 0),
    );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;
    if (!email.includes("@")) {
      setAlert("Email must contain @");
      return;
    }
    if (lines.length === 0) {
      setAlert("Your cart is empty");
      return;
    }
    setAlert("");
    setState("Placing order");
    mutation.mutate({ lines, total });
  };

  const list = orders.data ?? [];

  return (
    <main>
      <h1>Your cart</h1>
      <ul aria-label="Cart">
        {lines.map((l) => (
          <li key={l.name}>
            <span>{l.name}</span>{" "}
            <span role="status" aria-label={`${l.name} quantity`}>
              {l.quantity}
            </span>{" "}
            <button type="button" aria-label={`Add one ${l.name}`} onClick={() => change(l.name, 1)}>
              +
            </button>{" "}
            <button
              type="button"
              aria-label={`Remove one ${l.name}`}
              onClick={() => change(l.name, -1)}
            >
              -
            </button>
          </li>
        ))}
      </ul>
      <p>
        Total: <span role="status" aria-label="Total">{`$${total}`}</span>
      </p>
      <form aria-label="Checkout" onSubmit={submit} noValidate>
        <label>
          Email
          <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>{" "}
        <button type="submit" disabled={mutation.isPending}>
          Place order
        </button>
        {alert && <div role="alert">{alert}</div>}
      </form>
      <div role="status" aria-label="Order state">
        {state}
      </div>
      <section aria-label="Server orders">
        <h2>Server orders</h2>
        <div role="status" aria-label="Orders received">
          {list.length}
        </div>
        <ul aria-label="Orders">
          {list.map((o) => (
            <li key={o.number}>{`Order ${o.number}, $${o.total}`}</li>
          ))}
        </ul>
      </section>
    </main>
  );
};

export const App = () => (
  <QueryClientProvider client={client}>
    <Shop />
  </QueryClientProvider>
);
