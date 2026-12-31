import { describe, expect, it, vi } from "vitest";
import { createCollapseStore, type CollapsePersistence } from "./collapse-store";

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

function createServer() {
  const server = {
    closed: [] as string[],
    revision: 0,
    saves: [] as { closed: string[]; revision: string }[],
    finish: [] as ((saved: boolean) => void)[],
    failures: 0,
    snapshot(): CollapsePersistence {
      return {
        closed: server.closed,
        revision: String(server.revision),
        onSaveFailed: () => void server.failures++,
        save: (closed, revision) =>
          new Promise<boolean>((resolve) => {
            server.saves.push({ closed, revision });
            server.finish.push((saved) => {
              if (saved) {
                server.closed = closed;
                server.revision++;
              }
              resolve(saved);
            });
          }),
      };
    },
  };
  return server;
}

describe("collapse store", () => {
  it("saves one at a time, always the latest state with the newest revision", async () => {
    const server = createServer();
    const store = createCollapseStore();
    store.sync(server.snapshot());
    store.toggle("a");
    store.toggle("b");
    store.toggle("c");
    expect(server.saves).toEqual([{ closed: ["a"], revision: "0" }]);

    server.finish[0]!(true);
    await settle();
    expect(server.saves).toHaveLength(1);

    store.sync(server.snapshot());
    expect(server.saves[1]).toEqual({ closed: ["a", "b", "c"], revision: "1" });
  });

  it("keeps a toggle made between a save and its new revision", async () => {
    const server = createServer();
    const store = createCollapseStore();
    store.sync(server.snapshot());
    store.toggle("a");
    server.finish[0]!(true);
    await settle();
    store.toggle("a");
    expect(store.unsavedClosed()).toEqual([]);

    store.sync(server.snapshot());
    expect(server.saves[1]).toEqual({ closed: [], revision: "1" });
  });

  it("saves when the new revision arrives before the save resolves", async () => {
    const server = createServer();
    const store = createCollapseStore();
    store.sync(server.snapshot());
    store.toggle("a");
    store.toggle("b");
    server.finish[0]!(true);
    store.sync(server.snapshot());
    await settle();
    expect(server.saves[1]).toEqual({ closed: ["a", "b"], revision: "1" });
  });

  it("follows the saved document again once caught up", async () => {
    const server = createServer();
    const store = createCollapseStore();
    store.sync(server.snapshot());
    store.toggle("a");
    server.finish[0]!(true);
    await settle();
    store.sync(server.snapshot());
    expect(store.unsavedClosed()).toBeNull();
  });

  it("keeps the new state after a failure and does not retry until the next toggle", async () => {
    const server = createServer();
    const store = createCollapseStore();
    store.sync(server.snapshot());
    store.toggle("a");
    server.finish[0]!(false);
    await settle();
    store.sync(server.snapshot());
    expect(server.saves).toHaveLength(1);
    expect(server.failures).toBe(1);
    expect(store.unsavedClosed()).toEqual(["a"]);

    store.toggle("b");
    expect(server.saves[1]).toEqual({ closed: ["a", "b"], revision: "0" });
  });

  it("toggles in memory when nothing can be saved", () => {
    const store = createCollapseStore();
    const listener = vi.fn();
    store.subscribe(listener);
    store.sync(null);
    store.toggle("a");
    expect(store.unsavedClosed()).toEqual(["a"]);
    expect(listener).toHaveBeenCalledOnce();
  });
});
