import type { Group, GroupDocument } from "../../shared/settings";

export const MAX_GROUP_NAME_LENGTH = 40;
export const GENERAL_NAME = "General";

export function groupNameError(
  name: string,
  groups: readonly Group[],
  renamingId?: string,
): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "Enter a group name.";
  if (trimmed.length > MAX_GROUP_NAME_LENGTH) {
    return `Use ${MAX_GROUP_NAME_LENGTH} characters or fewer.`;
  }
  if (sameName(trimmed, GENERAL_NAME)) return "General is already used for unassigned projects.";
  const duplicate = groups.find((group) => group.id !== renamingId && sameName(group.name, trimmed));
  return duplicate ? `You already have a group called "${duplicate.name}".` : null;
}

function sameName(left: string, right: string): boolean {
  return left.toLocaleLowerCase() === right.toLocaleLowerCase();
}

export function newGroupId(): string {
  return `group_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function createGroup(groupDocument: GroupDocument, name: string, id: string): GroupDocument {
  return { ...groupDocument, groups: [...groupDocument.groups, { id, name: name.trim() }] };
}

export function renameGroup(groupDocument: GroupDocument, id: string, name: string): GroupDocument {
  return {
    ...groupDocument,
    groups: groupDocument.groups.map((group) =>
      group.id === id ? { id, name: name.trim() } : group,
    ),
  };
}

export function deleteGroup(groupDocument: GroupDocument, id: string): GroupDocument {
  return {
    groups: groupDocument.groups.filter((group) => group.id !== id),
    assignments: Object.fromEntries(
      Object.entries(groupDocument.assignments).filter(([, groupId]) => groupId !== id),
    ),
  };
}

export function moveGroup(groupDocument: GroupDocument, id: string, offset: -1 | 1): GroupDocument {
  const from = groupDocument.groups.findIndex((group) => group.id === id);
  const to = from + offset;
  if (from < 0 || to < 0 || to >= groupDocument.groups.length) return groupDocument;
  const groups = [...groupDocument.groups];
  [groups[from], groups[to]] = [groups[to]!, groups[from]!];
  return { ...groupDocument, groups };
}

export function assignProject(
  groupDocument: GroupDocument,
  project: string,
  groupId: string | null,
): GroupDocument {
  const { [project]: _previous, ...others } = groupDocument.assignments;
  return {
    ...groupDocument,
    assignments: groupId === null ? others : { ...others, [project]: groupId },
  };
}

export function assignedGroupId(groupDocument: GroupDocument, project: string): string | null {
  const groupId = groupDocument.assignments[project];
  return groupDocument.groups.some((group) => group.id === groupId) ? groupId! : null;
}

export function storedAssignmentCount(groupDocument: GroupDocument, groupId: string): number {
  return Object.values(groupDocument.assignments).filter((assigned) => assigned === groupId).length;
}

export function listedProjectCount(
  groupDocument: GroupDocument,
  projects: readonly string[],
  groupId: string,
): number {
  return projects.filter((project) => groupDocument.assignments[project] === groupId).length;
}

export function projectCountLabel(count: number): string {
  if (count === 0) return "No projects";
  return count === 1 ? "1 project" : `${count} projects`;
}

export function deleteWarning(assignmentCount: number): string {
  const subject =
    assignmentCount === 1 ? "Its project moves" : `Its ${assignmentCount} projects move`;
  return `${subject} to General. No projects or workspaces are deleted.`;
}
