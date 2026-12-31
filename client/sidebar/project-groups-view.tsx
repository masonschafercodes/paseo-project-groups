import {
  useProjects,
  useSettings,
  useWorkspaces,
  type PluginSidebarViewProps,
  type SettingsState,
} from "@getpaseo/plugin/client";
import { Fragment, type ReactNode } from "react";
import { ScrollView, Text, View } from "react-native";
import { projectKey } from "../../shared/project-key";
import { groupSettings } from "../../shared/settings";
import { bucketKeys, NO_PROJECT_BUCKET, readBuckets } from "../model/buckets";
import { comparePinned, compareProjects, compareWorkspaces, isListed } from "../model/ordering";
import { buildSections } from "../model/sections";
import { DecorativeIcon } from "../ui/decorative-icon";
import { sidebarMetrics } from "../ui/metrics";
import { useCollapsedSections } from "./collapsed-sections";
import { SidebarContext, useSidebar, type Sidebar } from "./context";
import { EmptyState, MutedMessage, Notice } from "./notices";
import { Row } from "./row";
import {
  GroupSection,
  PinnedSection,
  ProjectList,
  SectionDivider,
  type SidebarBucket,
  type SidebarProject,
} from "./sections";

function useSidebarEntries(activeWorkspaceKey: string | null) {
  const pinned = useWorkspaces({
    where: (item) => !!item.pinnedAt && isListed(item, item.ref.key === activeWorkspaceKey),
    orderBy: comparePinned,
  });
  const projectRefs = useProjects({ orderBy: compareProjects });
  const buckets = useWorkspaces({
    where: (item) => !item.pinnedAt && isListed(item, item.ref.key === activeWorkspaceKey),
    orderBy: compareWorkspaces,
    groupBy: bucketKeys(new Set(projectRefs.map(projectKey))),
  });
  const bucketOf = readBuckets(buckets);
  const projects: SidebarProject[] = projectRefs.map((project) => {
    const key = projectKey(project);
    return { key, project, ...bucketOf(key) };
  });
  const loose = bucketOf(NO_PROJECT_BUCKET);
  const withoutProject: SidebarBucket | null = loose.workspaces.length > 0 ? loose : null;
  const isEmpty = pinned.length === 0 && buckets.length === 0 && projects.length === 0;
  return { pinned, projects, withoutProject, isEmpty };
}

type GroupSettings = SettingsState<typeof groupSettings.schema>;

function GroupedProjects({ settings }: { settings: GroupSettings }) {
  const { activeWorkspaceKey, openGroupSettings } = useSidebar();
  const { pinned, projects, withoutProject, isEmpty } = useSidebarEntries(activeWorkspaceKey);

  let notice: ReactNode = null;
  const blocks: { key: string; content: ReactNode }[] = [];
  if (pinned.length > 0) {
    blocks.push({ key: "pinned", content: <PinnedSection pinned={pinned} /> });
  }
  if (settings.status === "error") {
    notice = (
      <Notice
        message="Couldn't load your groups. Showing projects without them."
        actions={[{ label: "Try again", onPress: () => void settings.reload() }]}
      />
    );
  }
  if (settings.status === "invalid") {
    notice = (
      <Notice
        message="Your saved groups can't be read. Showing projects without them."
        actions={[
          { label: "Try again", onPress: () => void settings.reload() },
          { label: "Open group settings", onPress: openGroupSettings },
        ]}
      />
    );
  }
  if (isEmpty) {
    blocks.push({ key: "empty", content: <EmptyState /> });
  } else if (settings.status === "ready") {
    for (const section of buildSections(settings.values, projects, withoutProject)) {
      blocks.push({ key: section.key, content: <GroupSection section={section} /> });
    }
  } else {
    blocks.push({
      key: "flat",
      content: <ProjectList projects={projects} withoutProject={withoutProject} />,
    });
  }

  return (
    <>
      {notice}
      {blocks.map((block, index) => (
        <Fragment key={block.key}>
          {index > 0 && settings.status === "ready" ? <SectionDivider /> : null}
          {block.content}
        </Fragment>
      ))}
      <EditGroupsRow />
    </>
  );
}

function EditGroupsRow() {
  const { theme, metrics, openGroupSettings } = useSidebar();
  return (
    <Row
      label="Edit groups"
      leading={<DecorativeIcon name="Settings2" size={16} color={theme.colors.foregroundMuted} />}
      onPress={openGroupSettings}
    >
      <Text
        numberOfLines={1}
        style={{ ...metrics.primaryText, color: theme.colors.foregroundMuted }}
      >
        Edit groups
      </Text>
    </Row>
  );
}

type SidebarBase = Omit<Sidebar, "isOpen" | "toggle">;

function Content({ base }: { base: SidebarBase }) {
  const groups = useSettings(groupSettings);
  const collapsed = useCollapsedSections();
  return (
    <SidebarContext.Provider
      value={{ ...base, isOpen: collapsed.isOpen, toggle: collapsed.toggle }}
    >
      <ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
        {groups.status === "loading" || collapsed.loading ? (
          <MutedMessage>Loading groups…</MutedMessage>
        ) : (
          <GroupedProjects settings={groups} />
        )}
      </ScrollView>
    </SidebarContext.Provider>
  );
}

export function createProjectGroupsView(openGroupSettings: () => void) {
  return function ProjectGroupsView({
    theme,
    layout,
    active,
    navigation,
    dismiss,
  }: PluginSidebarViewProps) {
    const base: SidebarBase = {
      theme,
      metrics: sidebarMetrics(theme, layout),
      activeWorkspaceKey: active.workspace?.key ?? null,
      navigation,
      openGroupSettings: () => {
        openGroupSettings();
        dismiss();
      },
    };
    return (
      <View style={{ flex: 1 }}>
        <Content base={base} />
      </View>
    );
  };
}
