import type { PluginWorkspaceSnapshot } from "@getpaseo/plugin";
import { projectKey } from "../../shared/project-key";
import type { WorkspaceBucket } from "./sections";
import { STATUS, type IndicatorCounts } from "./status";

const INDICATORS = Object.keys(STATUS) as (keyof typeof STATUS)[];

export const NO_PROJECT_BUCKET = "";

export function bucketKeys(listedProjects: ReadonlySet<string>) {
  return (workspace: Pick<PluginWorkspaceSnapshot, "project" | "indicator">): string[] => {
    const own = workspace.project ? projectKey(workspace.project) : NO_PROJECT_BUCKET;
    const bucket = listedProjects.has(own) ? own : NO_PROJECT_BUCKET;
    return [`all|${bucket}`, `${workspace.indicator}|${bucket}`];
  };
}

export function readBuckets<Ref>(
  groups: readonly { key: string; items: readonly Ref[] }[],
): (project: string) => WorkspaceBucket<Ref> {
  const itemsByKey = new Map(groups.map((group) => [group.key, group.items]));
  return (project) => {
    const indicators: IndicatorCounts = {};
    for (const indicator of INDICATORS) {
      indicators[indicator] = itemsByKey.get(`${indicator}|${project}`)?.length ?? 0;
    }
    return { workspaces: itemsByKey.get(`all|${project}`) ?? [], indicators };
  };
}
