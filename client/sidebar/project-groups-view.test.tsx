import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, create, type ReactTestRenderer } from "react-test-renderer";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createProjectGroupsView } from "./project-groups-view";

const host = vi.hoisted(() => ({
  groupReads: 0,
  groupReadFails: false,
  closed: [] as string[],
  archivedIds: [] as string[],
  archiveCalls: [] as unknown[],
  archiveResults: [] as unknown[],
  toasts: [] as string[],
}));

vi.mock("react-native", () => ({
  Platform: { OS: "web" },
  Pressable: "Pressable",
  ScrollView: "ScrollView",
  Text: "Text",
  View: "View",
}));

vi.mock("@getpaseo/plugin/client/ui", () => ({
  Icon: "Icon",
  ProjectIcon: "ProjectIcon",
  Modal: Object.assign(({ children }: { children: unknown }) => children, {
    Content: "ModalContent",
  }),
  useToast: () => ({
    show: (message: string) => host.toasts.push(message),
    error: (message: string) => host.toasts.push(message),
  }),
}));

vi.mock("@getpaseo/plugin/client", async () => {
  const { useQuery } = await import("@tanstack/react-query");
  const ref = (kind: string, id: string) => ({ kind, hostId: "h", id, key: `h:${id}` });
  const project = { ref: ref("project", "p"), displayName: "Listed", rootPath: "/listed" };
  const workspace = (id: string, title: string, projectRef: unknown) => ({
    ref: ref("workspace", id),
    id,
    name: title,
    title,
    project: projectRef,
    indicator: "failed",
    createdAt: null,
    pinnedAt: null,
    background: false,
    archivingAt: null,
  });
  const workspaces = [
    workspace("1", "In project", project.ref),
    workspace("2", "Also in project", project.ref),
    workspace("3", "Loose", null),
  ];
  type Item = (typeof workspaces)[number];

  async function readGroups() {
    host.groupReads += 1;
    await new Promise((resolve) => setTimeout(resolve, 1));
    if (host.groupReadFails) throw new Error("EISDIR");
    return { groups: [{ id: "a", name: "Alpha" }], assignments: {} };
  }

  function useGroupSettings() {
    const query = useQuery({ queryKey: ["groups"], queryFn: readGroups, staleTime: Infinity });
    const actions = { reload: () => query.refetch() };
    if (query.isPending) return { ...actions, status: "loading" };
    if (query.isError) return { ...actions, status: "error" };
    return { ...actions, status: "ready", values: query.data, revision: "1" };
  }

  const collapsed = () => ({ status: "ready", values: { closed: host.closed }, revision: "1" });

  return {
    useSettings: (definition: { id: string }) =>
      definition.id === "groups" ? useGroupSettings() : collapsed(),
    useHosts: () => [{ serverId: "h", status: "online" }],
    usePaseo: () => ({
      workspaces: {
        ref: (target: { id: string }) => ({
          archive: async (options: unknown) => {
            host.archiveCalls.push(options);
            const result = host.archiveResults.shift() as { archivedAt: string | null };
            if (result.archivedAt) host.archivedIds.push(target.id);
            return result;
          },
        }),
      },
    }),
    useProjects: () => [project.ref],
    useProject: (_ref: unknown, select: (value: typeof project) => unknown) => select(project),
    useWorkspace: (target: { id: string }, select: (value: Item) => unknown) =>
      host.archivedIds.includes(target.id)
        ? null
        : select(workspaces.find((item) => item.id === target.id)!),
    useWorkspaces: (query: {
      where(item: Item): boolean;
      groupBy?(item: Item): string[];
    }) => {
      const matches = workspaces.filter(query.where);
      if (!query.groupBy) return matches.map((item) => item.ref);
      const groups = new Map<string, unknown[]>();
      for (const item of matches) {
        for (const key of query.groupBy(item)) {
          groups.set(key, [...(groups.get(key) ?? []), item.ref]);
        }
      }
      return [...groups].map(([key, items]) => ({ key, items }));
    },
  };
});

const openGroupSettings = vi.fn();
const View = createProjectGroupsView(openGroupSettings);
let renderer: ReactTestRenderer;

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 50)));

async function renderSidebar() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const theme = { colors: {}, fontSize: {} };
  const props = {
    theme,
    layout: { compact: false, platform: "web" },
    active: { workspace: { key: "h:3" }, agent: null },
    navigation: {},
    dismiss: () => {},
  } as unknown as Parameters<typeof View>[0];
  await act(async () => {
    renderer = create(
      <QueryClientProvider client={client}>
        <View {...props} />
      </QueryClientProvider>,
    );
  });
  await settle();
}

function pressables(label: string) {
  return renderer.root.findAll(
    (node) => String(node.type) === "Pressable" && node.props.accessibilityLabel === label,
  );
}

function shows(text: string) {
  return JSON.stringify(renderer.toJSON()).includes(text);
}

async function press(text: string) {
  const [button] = renderer.root.findAll(
    (node) =>
      String(node.type) === "Pressable" &&
      node.findAll((child) => child.props.children === text).length > 0,
  );
  await act(async () => button!.props.onPress());
  await settle();
}

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  Object.assign(host, { groupReads: 0, groupReadFails: false, closed: [] });
  Object.assign(host, { archivedIds: [], archiveCalls: [], archiveResults: [], toasts: [] });
});

afterEach(() => act(() => renderer.unmount()));

describe("sidebar view with unreadable groups", () => {
  it("reads once, then again only on Try again", async () => {
    host.groupReadFails = true;
    await renderSidebar();
    await settle();
    expect(host.groupReads).toBe(1);
    expect(shows("Couldn't load your groups.")).toBe(true);
    expect(pressables("Listed project")).toHaveLength(1);
    expect(pressables("Edit groups")).toHaveLength(1);

    await press("Try again");
    expect(host.groupReads).toBe(2);
    expect(shows("Couldn't load your groups.")).toBe(true);

    host.groupReadFails = false;
    await press("Try again");
    expect(host.groupReads).toBe(3);
    expect(pressables("Alpha group")).toHaveLength(1);
  });
});

describe("sidebar view accessibility and rollup", () => {
  it("marks only the active workspace as current", async () => {
    await renderSidebar();
    expect(pressables("Loose, failed")[0]!.props["aria-current"]).toBe(true);
    expect(pressables("In project, failed")[0]!.props["aria-current"]).toBeUndefined();
  });

  it("names No project without repeating the word", async () => {
    await renderSidebar();
    expect(pressables("No project")).toHaveLength(1);
    host.closed = ["no-project"];
    await act(() => renderer.unmount());
    await renderSidebar();
    expect(pressables("No project, 1 failed")).toHaveLength(1);
  });

  it("keeps the count beside the status until the action shows", async () => {
    host.closed = ["project:h/p"];
    await renderSidebar();
    const row = () => pressables("Listed project, 2 failed")[0]!;
    const order = () =>
      row()
        .children.map((child) => (typeof child === "string" ? child : child.props))
        .map((props) => {
          if (typeof props === "string") return props;
          if (props.children === "2") return "count";
          return props.style?.width === 24 ? "action slot" : "other";
        })
        .filter((name) => name !== "other");
    expect(order()).toEqual(["count"]);
    await act(async () => row().props.onHoverIn());
    expect(order()).toEqual(["count", "action slot"]);
  });
});

describe("archiving a workspace", () => {
  const archived = { archivedAt: "2026-01-01T00:00:00Z", error: null };
  const blocked = { archivedAt: null, error: null, warnings: [{ message: "Uncommitted changes" }] };

  async function pressLabel(label: string) {
    await act(async () => pressables(label)[0]!.props.onPress());
    await settle();
  }

  const realNow = Date.now;
  let skippedMs = 0;
  const passDoubleClickGuard = () => (skippedMs += 1000);

  beforeEach(() => {
    passDoubleClickGuard();
    vi.spyOn(Date, "now").mockImplementation(() => realNow() + skippedMs);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("ignores a second click on whatever slides under the pointer", async () => {
    openGroupSettings.mockClear();
    host.archiveResults = [archived, archived];
    await renderSidebar();
    await pressLabel("Archive In project");
    expect(pressables("Archive In project")).toHaveLength(0);
    await pressLabel("Archive Also in project");
    await pressLabel("Edit groups");
    expect(host.archivedIds).toEqual(["1"]);
    expect(openGroupSettings).not.toHaveBeenCalled();

    passDoubleClickGuard();
    await pressLabel("Archive Also in project");
    expect(host.archivedIds).toEqual(["1", "2"]);
    passDoubleClickGuard();
    await pressLabel("Edit groups");
    expect(openGroupSettings).toHaveBeenCalledOnce();
  });

  it("archives without forcing when nothing would be lost", async () => {
    host.archiveResults = [archived];
    await renderSidebar();
    await pressLabel("Archive Loose");
    expect(host.archiveCalls).toEqual([undefined]);
    expect(host.toasts).toEqual(['Archived "Loose".']);
  });

  it("forces only after the warnings are confirmed", async () => {
    host.archiveResults = [blocked, archived];
    await renderSidebar();
    await pressLabel("Archive Loose");
    expect(shows("Uncommitted changes")).toBe(true);
    expect(host.archiveCalls).toEqual([undefined]);

    await press("Archive anyway");
    expect(host.archiveCalls).toEqual([undefined, { force: true }]);
    expect(shows("Uncommitted changes")).toBe(false);
  });

  it("changes nothing when the warnings are cancelled", async () => {
    host.archiveResults = [blocked];
    await renderSidebar();
    await pressLabel("Archive Loose");
    await press("Cancel");
    expect(host.archiveCalls).toHaveLength(1);
    expect(shows("Uncommitted changes")).toBe(false);
    expect(host.toasts).toEqual([]);
  });

  it("reports a host error", async () => {
    host.archiveResults = [{ archivedAt: null, error: "busy" }];
    await renderSidebar();
    await pressLabel("Archive Loose");
    expect(host.toasts).toEqual(['Couldn\'t archive "Loose". Try again.']);
  });
});
