export type Line = { name: string; price: number; quantity: number };
export type Order = { number: number; lines: Line[]; total: number };

const orders: Order[] = [];
let next = 1001;

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export const placeOrder = async (input: {
  lines: Line[];
  total: number;
}): Promise<{ number: number }> => {
  await delay(800);
  const number = next++;
  orders.push({ number, lines: input.lines, total: input.total });
  return { number };
};

export const listOrders = async (): Promise<Order[]> => orders.map((o) => ({ ...o }));
