export type Article = { id: number; title: string; authorId: string };

const ARTICLES: Article[] = [
  { id: 1, title: "Typed routes", authorId: "ada" },
  { id: 2, title: "Queries without waterfalls", authorId: "grace" },
  { id: 3, title: "A store is a state machine", authorId: "ada" },
  { id: 4, title: "Forms that validate", authorId: "alan" },
  { id: 5, title: "One trace per click", authorId: "grace" },
  { id: 6, title: "Server rendering", authorId: "ada" },
  { id: 7, title: "The outbox", authorId: "alan" },
  { id: 8, title: "Keyed lists", authorId: "grace" },
];

const AUTHORS: Record<string, string> = {
  ada: "Ada Lovelace",
  grace: "Grace Hopper",
  alan: "Alan Turing",
};

let calls = 0;
const listeners = new Set<() => void>();

const bump = () => {
  calls += 1;
  listeners.forEach((l) => l());
};

export const subscribeCalls = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const getCalls = () => calls;

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export const articles = async (): Promise<Article[]> => {
  await delay(200);
  bump();
  return ARTICLES.map((a) => ({ ...a }));
};

export const author = async (authorId: string): Promise<{ name: string }> => {
  await delay(200);
  bump();
  return { name: AUTHORS[authorId] ?? authorId };
};
