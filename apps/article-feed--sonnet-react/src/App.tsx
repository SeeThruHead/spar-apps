import { useSyncExternalStore } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from "@tanstack/react-query";
import { articles, author, getCalls, subscribeCalls } from "./server/server";
import type { Article } from "./server/server";
import "./styles.css";

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: Infinity } },
});

const ServerCalls = () => {
  const n = useSyncExternalStore(subscribeCalls, getCalls);
  return (
    <div role="status" aria-label="Server calls">
      {n}
    </div>
  );
};

const Card = ({ article }: { article: Article }) => {
  const q = useQuery({
    queryKey: ["author", article.authorId],
    queryFn: () => author(article.authorId),
  });
  return (
    <li>
      <article aria-label={article.title}>
        <h2>{article.title}</h2>
        <p>By {q.data ? q.data.name : "..."}</p>
      </article>
    </li>
  );
};

const List = ({ items }: { items: Article[] }) => (
  <ul aria-label="Articles">
    {items.map((a) => (
      <Card key={a.id} article={a} />
    ))}
  </ul>
);

const Feed = () => {
  const q = useQuery({ queryKey: ["articles"], queryFn: articles });
  return (
    <>
      <button type="button" onClick={() => void q.refetch()}>
        Reload
      </button>
      {q.isFetching || !q.data ? (
        <div role="status">Loading articles</div>
      ) : (
        <List items={q.data} />
      )}
    </>
  );
};

export const App = () => (
  <QueryClientProvider client={client}>
    <h1>Articles</h1>
    <ServerCalls />
    <Feed />
  </QueryClientProvider>
);
