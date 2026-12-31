import type { GroupDocument } from "../../shared/settings";
import { assignedGroupId, GENERAL_NAME } from "./group-edits";
import type { IndicatorCounts } from "./status";

export interface WorkspaceBucket<Ref> {
  workspaces: readonly Ref[];
  indicators: IndicatorCounts;
}

export interface ProjectEntry<Project, Ref> extends WorkspaceBucket<Ref> {
  key: string;
  project: Project;
}

export interface Section<Project, Ref> {
  key: string;
  name: string;
  isCustomGroup: boolean;
  projects: ProjectEntry<Project, Ref>[];
  withoutProject: WorkspaceBucket<Ref> | null;
}

export function groupSectionKey(groupId: string): string {
  return `group:${groupId}`;
}

export function projectSectionKey(project: string): string {
  return `project:${project}`;
}

export const GENERAL_SECTION_KEY = "general";
export const NO_PROJECT_SECTION_KEY = "no-project";

export function buildSections<Project, Ref>(
  groupDocument: GroupDocument,
  projects: readonly ProjectEntry<Project, Ref>[],
  withoutProject: WorkspaceBucket<Ref> | null,
): Section<Project, Ref>[] {
  const membersOf = (groupId: string | null) =>
    projects.filter((entry) => assignedGroupId(groupDocument, entry.key) === groupId);
  const custom = groupDocument.groups.map((group) => ({
    key: groupSectionKey(group.id),
    name: group.name,
    isCustomGroup: true,
    projects: membersOf(group.id),
    withoutProject: null,
  }));
  const general = {
    key: GENERAL_SECTION_KEY,
    name: GENERAL_NAME,
    isCustomGroup: false,
    projects: membersOf(null),
    withoutProject,
  };
  const hasGeneral = general.projects.length > 0 || withoutProject !== null;
  return hasGeneral ? [...custom, general] : custom;
}
