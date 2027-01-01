import { useProject, type ProjectRef, type WorkspaceRef } from "@getpaseo/plugin/client";
import { ProjectIcon } from "@getpaseo/plugin/client/ui";
import { Text, View } from "react-native";
import {
  NO_PROJECT_SECTION_KEY,
  projectSectionKey,
  type ProjectEntry,
  type Section,
  type WorkspaceBucket,
} from "../model/sections";
import { rollup, STATUS, visibleCount, type Rollup } from "../model/status";
import { DecorativeIcon } from "../ui/decorative-icon";
import { ROW_PADDING } from "../ui/metrics";
import { useSidebar } from "./context";
import { Row } from "./row";
import { SectionTitle, StatusIcon } from "./row-content";
import { WorkspaceRow } from "./workspace-row";

export type SidebarProject = ProjectEntry<ProjectRef, WorkspaceRef>;
export type SidebarSection = Section<ProjectRef, WorkspaceRef>;
export type SidebarBucket = WorkspaceBucket<WorkspaceRef>;

function closedSummary(open: boolean, buckets: readonly SidebarBucket[]): Rollup | null {
  return open ? null : rollup(buckets.map((bucket) => bucket.indicators));
}

function sectionLabel(subject: string, summary: Rollup | null): string {
  if (!summary) return subject;
  return `${subject}, ${summary.count} ${STATUS[summary.indicator].spoken}`;
}

function summaryProps(summary: Rollup | null) {
  return {
    count: summary ? visibleCount(summary.count) : null,
    status: summary ? <StatusIcon indicator={summary.indicator} /> : null,
  };
}

function useContainsActive(buckets: readonly SidebarBucket[]): boolean {
  const { activeWorkspaceKey } = useSidebar();
  return buckets.some((bucket) =>
    bucket.workspaces.some((workspace) => workspace.key === activeWorkspaceKey),
  );
}

function WorkspaceRows({ workspaces }: { workspaces: readonly WorkspaceRef[] }) {
  return workspaces.map((workspace) => (
    <WorkspaceRow key={workspace.key} reference={workspace} />
  ));
}

export function ProjectSection({ entry }: { entry: SidebarProject }) {
  const { navigation, isOpen, toggle } = useSidebar();
  const name = useProject(entry.project, (project) => project.displayName);
  const sectionKey = projectSectionKey(entry.key);
  const hasWorkspaces = entry.workspaces.length > 0;
  const open = hasWorkspaces && isOpen(sectionKey);
  const summary = hasWorkspaces ? closedSummary(open, [entry]) : null;
  const containsActive = useContainsActive([entry]);
  if (name === null) return null;
  const newWorkspace = () => navigation.openProject(entry.project);
  return (
    <View>
      <Row
        label={hasWorkspaces ? sectionLabel(`${name} project`, summary) : `New workspace in ${name}`}
        aria-expanded={hasWorkspaces ? open : undefined}
        leading={<ProjectIcon project={entry.project} size={16} />}
        marked={!open && containsActive}
        {...summaryProps(summary)}
        actions={[
          {
            icon: "Plus",
            label: `New workspace in ${name}`,
            onPress: newWorkspace,
            alwaysVisible: !hasWorkspaces,
          },
        ]}
        onPress={hasWorkspaces ? () => toggle(sectionKey) : newWorkspace}
      >
        <SectionTitle
          name={name}
          variant="project"
          muted={!hasWorkspaces}
          open={hasWorkspaces ? open : null}
        />
      </Row>
      {open ? <WorkspaceRows workspaces={entry.workspaces} /> : null}
    </View>
  );
}

export function NoProjectSection({ bucket }: { bucket: SidebarBucket }) {
  const { theme, isOpen, toggle } = useSidebar();
  const open = isOpen(NO_PROJECT_SECTION_KEY);
  const summary = closedSummary(open, [bucket]);
  const containsActive = useContainsActive([bucket]);
  return (
    <View>
      <Row
        label={sectionLabel("No project", summary)}
        aria-expanded={open}
        leading={<DecorativeIcon name="Folder" size={16} color={theme.colors.foregroundMuted} />}
        marked={!open && containsActive}
        {...summaryProps(summary)}
        onPress={() => toggle(NO_PROJECT_SECTION_KEY)}
      >
        <SectionTitle name="No project" variant="project" open={open} />
      </Row>
      {open ? <WorkspaceRows workspaces={bucket.workspaces} /> : null}
    </View>
  );
}

export function ProjectList({
  projects,
  withoutProject,
}: {
  projects: readonly SidebarProject[];
  withoutProject: SidebarBucket | null;
}) {
  return (
    <>
      {projects.map((entry) => (
        <ProjectSection key={entry.key} entry={entry} />
      ))}
      {withoutProject ? <NoProjectSection bucket={withoutProject} /> : null}
    </>
  );
}

export function GroupSection({ section }: { section: SidebarSection }) {
  const { theme, metrics, isOpen, toggle, openGroupSettings } = useSidebar();
  const open = isOpen(section.key);
  const buckets = section.withoutProject
    ? [...section.projects, section.withoutProject]
    : section.projects;
  const summary = closedSummary(open, buckets);
  const containsActive = useContainsActive(buckets);
  return (
    <View>
      <Row
        label={sectionLabel(`${section.name} group`, summary)}
        aria-expanded={open}
        reservesLeading={false}
        marked={!open && containsActive}
        {...summaryProps(summary)}
        onPress={() => toggle(section.key)}
      >
        <SectionTitle name={section.name} variant="group" open={open} />
      </Row>
      {open ? (
        <ProjectList projects={section.projects} withoutProject={section.withoutProject} />
      ) : null}
      {open && section.isCustomGroup && section.projects.length === 0 ? (
        <Row label={`Add projects to ${section.name}`} onPress={openGroupSettings}>
          <Text
            numberOfLines={1}
            style={{ ...metrics.primaryText, color: theme.colors.foregroundMuted }}
          >
            Add projects…
          </Text>
        </Row>
      ) : null}
    </View>
  );
}

export function PinnedSection({ pinned }: { pinned: readonly WorkspaceRef[] }) {
  const { theme, metrics } = useSidebar();
  return (
    <View>
      <View style={{ minHeight: metrics.rowHeight, justifyContent: "center", paddingLeft: ROW_PADDING }}>
        <Text
          accessibilityRole="header"
          style={{
            ...metrics.secondaryText,
            fontWeight: "600",
            color: theme.colors.foregroundMuted,
          }}
        >
          Pinned
        </Text>
      </View>
      {pinned.map((workspace) => (
        <WorkspaceRow key={workspace.key} reference={workspace} inPinned />
      ))}
    </View>
  );
}

export function SectionDivider() {
  const { theme } = useSidebar();
  return (
    <View
      style={{ height: 1, marginTop: 8, marginBottom: 4, backgroundColor: theme.colors.border }}
    />
  );
}
