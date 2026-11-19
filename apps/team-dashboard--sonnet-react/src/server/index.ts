const delay = <T,>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), 300));

export const me = () => delay({ name: "Ada Lovelace", teamId: "core" });
export const team = (teamId: string) =>
  delay(
    teamId === "core"
      ? { name: "Core team", members: 7 }
      : { name: "Unknown team", members: 0 },
  );
export const notifications = () => delay({ unread: 4 });
export const billing = () => delay({ plan: "Team", renews: "1 March" });
export const activity = () =>
  delay({ items: ["Deployed api", "Merged the router", "Closed 3 tickets"] });
