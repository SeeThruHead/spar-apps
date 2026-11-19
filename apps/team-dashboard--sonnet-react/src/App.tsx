import { useState, type ReactNode } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import * as server from "./server";
import "./styles.css";

const Panel = ({
  name,
  ready,
  children,
}: {
  name: string;
  ready: boolean;
  children: ReactNode;
}) => (
  <section role="region" aria-label={name}>
    <h2>{name}</h2>
    {ready ? children : <p role="status">Loading</p>}
  </section>
);

const Dashboard = () => {
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ["me"], queryFn: server.me });
  const teamId = me.data?.teamId;
  const team = useQuery({
    queryKey: ["team", teamId],
    queryFn: () => server.team(teamId as string),
    enabled: !!me.data,
  });
  const notifications = useQuery({
    queryKey: ["notifications"],
    queryFn: server.notifications,
    enabled: !!team.data,
  });
  const billing = useQuery({
    queryKey: ["billing"],
    queryFn: server.billing,
    enabled: !!notifications.data,
  });
  const activity = useQuery({
    queryKey: ["activity"],
    queryFn: server.activity,
    enabled: !!billing.data,
  });

  const allReady =
    !!me.data &&
    !!team.data &&
    !!notifications.data &&
    !!billing.data &&
    !!activity.data;

  return (
    <main>
      <h1>Dashboard</h1>
      <p role="status" aria-label="Dashboard state">
        {allReady ? "Dashboard ready" : "Loading dashboard"}
      </p>
      <button type="button" onClick={() => void qc.resetQueries()}>
        Refresh
      </button>
      <Panel name="Profile" ready={!!me.data}>
        <p>Signed in as {me.data?.name}</p>
      </Panel>
      <Panel name="Team" ready={!!team.data}>
        <p>{`${team.data?.name}, ${team.data?.members} members`}</p>
      </Panel>
      <Panel name="Notifications" ready={!!notifications.data}>
        <p>{`${notifications.data?.unread} unread`}</p>
      </Panel>
      <Panel name="Billing" ready={!!billing.data}>
        <p>{`${billing.data?.plan} plan, renews ${billing.data?.renews}`}</p>
      </Panel>
      <Panel name="Activity" ready={!!activity.data}>
        <ul>
          {activity.data?.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Panel>
    </main>
  );
};

export const App = () => {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, staleTime: Infinity, refetchOnWindowFocus: false },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <Dashboard />
    </QueryClientProvider>
  );
};
