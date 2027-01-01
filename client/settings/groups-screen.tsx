import { useProjects, useSettings, type PluginSurfaceProps } from "@getpaseo/plugin/client";
import { SettingsAction, SettingsCard, SettingsSection } from "@getpaseo/plugin/client/ui";
import { useState } from "react";
import { Text, View } from "react-native";
import { projectKey } from "../../shared/project-key";
import { groupSettings } from "../../shared/settings";
import { compareProjects } from "../model/ordering";
import { ConfirmModal } from "../ui/confirm-modal";
import { GroupsSection } from "./groups-section";
import { ProjectsSection } from "./projects-section";
import { SaveFailedRow } from "./save-failed-row";

export function GroupsScreen({ theme, layout }: PluginSurfaceProps) {
  const settings = useSettings(groupSettings);
  const projects = useProjects({ orderBy: compareProjects });
  const [confirmingReset, setConfirmingReset] = useState(false);
  const reload = () => void settings.reload();

  if (settings.status === "loading") {
    return <Text style={{ color: theme.colors.foregroundMuted }}>Loading groups…</Text>;
  }
  if (settings.status === "error") {
    return (
      <SettingsSection title="Groups">
        <SettingsCard>
          <SettingsAction
            label="Couldn't load your groups"
            hint={settings.error}
            actionLabel="Try again"
            onPress={reload}
          />
        </SettingsCard>
      </SettingsSection>
    );
  }
  if (settings.status === "invalid") {
    return (
      <SettingsSection title="Groups">
        <SettingsCard>
          {settings.saveError ? (
            <SaveFailedRow key="save-failed" error={settings.saveError} onReload={reload} />
          ) : null}
          <SettingsAction
            key="reset"
            label="Your saved groups can't be read"
            hint="Resetting removes every group. Projects and workspaces are not affected."
            actionLabel="Reset groups"
            disabled={settings.saving}
            onPress={() => setConfirmingReset(true)}
          />
          <SettingsAction
            key="reload"
            label="Read them again"
            actionLabel="Try again"
            disabled={settings.saving}
            onPress={reload}
          />
        </SettingsCard>
        <ConfirmModal
          open={confirmingReset}
          title="Reset groups?"
          body="This removes your saved groups and moves every project to General."
          confirmLabel="Reset groups"
          onConfirm={() => {
            setConfirmingReset(false);
            void settings.reset();
          }}
          onClose={() => setConfirmingReset(false)}
          theme={theme}
          compact={layout.compact}
        />
      </SettingsSection>
    );
  }

  const editor = {
    values: settings.values,
    saving: settings.saving,
    saveError: settings.saveError,
    save: (next: typeof settings.values) => settings.save(next, settings.revision),
    reload,
  };
  return (
    <View>
      <GroupsSection
        editor={editor}
        projects={projects.map(projectKey)}
        theme={theme}
        compact={layout.compact}
      />
      <ProjectsSection editor={editor} projects={projects} />
    </View>
  );
}
