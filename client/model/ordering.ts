import type { PluginProjectSnapshot, PluginWorkspaceSnapshot } from "@getpaseo/plugin";

type Titled = Pick<PluginWorkspaceSnapshot, "title" | "name">;
type Sortable = Titled & Pick<PluginWorkspaceSnapshot, "createdAt" | "id">;
type Pinnable = Sortable & Pick<PluginWorkspaceSnapshot, "pinnedAt">;
type Named = Pick<PluginProjectSnapshot, "displayName" | "rootPath">;

export function displayTitle(workspace: Titled): string {
  return workspace.title?.trim() || workspace.name.trim() || "Untitled workspace";
}

export function compareProjects(left: Named, right: Named): number {
  return (
    compareText(left.displayName, right.displayName) || compareText(left.rootPath, right.rootPath)
  );
}

export function compareWorkspaces(left: Sortable, right: Sortable): number {
  return (
    compareNewestFirst(left.createdAt, right.createdAt) ||
    compareText(displayTitle(left), displayTitle(right)) ||
    left.id.localeCompare(right.id)
  );
}

export function comparePinned(left: Pinnable, right: Pinnable): number {
  return (
    Date.parse(left.pinnedAt ?? "") - Date.parse(right.pinnedAt ?? "") ||
    compareWorkspaces(left, right)
  );
}

export function isListed(
  workspace: Pick<PluginWorkspaceSnapshot, "background">,
  isActive: boolean,
): boolean {
  return isActive || !workspace.background;
}

function compareText(left: string, right: string): number {
  return left.localeCompare(right, undefined, { sensitivity: "base" });
}

function compareNewestFirst(left: string | null, right: string | null): number {
  if (left === right) return 0;
  if (left === null) return 1;
  if (right === null) return -1;
  return Date.parse(right) - Date.parse(left);
}
