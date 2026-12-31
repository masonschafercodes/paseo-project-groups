import type { WorkspaceIndicator } from "@getpaseo/plugin";
import { describe, expect, it } from "vitest";
import { bucketKeys, NO_PROJECT_BUCKET, readBuckets } from "./buckets";
import { compareWorkspaces } from "./ordering";

function workspace(
  id: string,
  projectId: string | null,
  day: number,
  indicator: WorkspaceIndicator = "done",
) {
  const project = projectId
    ? { kind: "project" as const, key: projectId, hostId: "h", id: projectId }
    : null;
  const createdAt = `2026-01-0${day}T00:00:00Z`;
  return { id, name: id, title: null, createdAt, project, indicator };
}

function bucketsFor(listed: string[], workspaces: ReturnType<typeof workspace>[]) {
  const keysOf = bucketKeys(new Set(listed));
  const groups = new Map<string, string[]>();
  for (const item of [...workspaces].sort(compareWorkspaces)) {
    for (const key of keysOf(item)) groups.set(key, [...(groups.get(key) ?? []), item.id]);
  }
  return readBuckets([...groups].map(([key, items]) => ({ key, items })));
}

const workspaces = [
  workspace("loose-old", null, 1, "failed"),
  workspace("listed", "1", 2, "running"),
  workspace("orphan", "2", 3, "failed"),
  workspace("loose-new", null, 4),
];

describe("buckets", () => {
  it("files workspaces of listed projects under their project", () => {
    const bucketOf = bucketsFor(["h/1", "h/2"], workspaces);
    expect(bucketOf("h/1").workspaces).toEqual(["listed"]);
    expect(bucketOf("h/2").workspaces).toEqual(["orphan"]);
    expect(bucketOf("h/2").indicators.failed).toBe(1);
    expect(bucketOf(NO_PROJECT_BUCKET).workspaces).toEqual(["loose-new", "loose-old"]);
  });

  it("keeps workspaces of unlisted projects under No project, in workspace order", () => {
    const bucketOf = bucketsFor(["h/1"], workspaces);
    expect(bucketOf(NO_PROJECT_BUCKET).workspaces).toEqual(["loose-new", "orphan", "loose-old"]);
    expect(bucketOf("h/2").workspaces).toEqual([]);
  });

  it("counts unlisted workspaces in the No project indicators", () => {
    const indicators = bucketsFor(["h/1"], workspaces)(NO_PROJECT_BUCKET).indicators;
    expect(indicators.failed).toBe(2);
    expect(indicators.done).toBe(1);
    expect(indicators.running).toBe(0);
  });
});
