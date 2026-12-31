import type { PluginClientContext } from "@getpaseo/plugin/client";
import { GroupsScreen } from "./client/settings/groups-screen";
import { createProjectGroupsView } from "./client/sidebar/project-groups-view";

export default function contribute(client: PluginClientContext) {
  const stopSettings = client.addSettingsScreen({
    id: "groups",
    title: "Groups",
    icon: "FolderTree",
    Component: GroupsScreen,
  });
  const stopView = client.addSidebarView({
    id: "project-groups",
    title: "Project groups",
    description: "Group related projects above their workspaces.",
    Component: createProjectGroupsView(() => client.openSettings("groups")),
  });
  return () => {
    stopView();
    stopSettings();
  };
}
