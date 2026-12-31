import { useHosts, useProject, type ProjectRef } from "@getpaseo/plugin/client";
import { SettingsCard, SettingsRow, SettingsSection, SettingsSelect } from "@getpaseo/plugin/client/ui";
import { projectKey } from "../../shared/project-key";
import { assignedGroupId, assignProject, GENERAL_NAME } from "../model/group-edits";
import type { EditableGroups } from "./groups-section";

const GENERAL_VALUE = "";

function ProjectAssignmentRow({
  project,
  editor,
}: {
  project: ProjectRef;
  editor: EditableGroups;
}) {
  const snapshot = useProject(project);
  const hosts = useHosts();
  if (!snapshot) return null;
  const host = hosts.find((candidate) => candidate.serverId === project.hostId);
  const key = projectKey(project);
  const options = [
    ...editor.values.groups.map((group) => ({ label: group.name, value: group.id })),
    { label: GENERAL_NAME, value: GENERAL_VALUE },
  ];
  return (
    <SettingsSelect
      label={snapshot.displayName}
      hint={hosts.length > 1 && host ? `${host.label} · ${snapshot.rootPath}` : snapshot.rootPath}
      value={assignedGroupId(editor.values, key) ?? GENERAL_VALUE}
      options={options}
      disabled={editor.saving}
      onValueChange={(groupId) =>
        void editor.save(
          assignProject(editor.values, key, groupId === GENERAL_VALUE ? null : groupId),
        )
      }
    />
  );
}

export function ProjectsSection({
  editor,
  projects,
}: {
  editor: EditableGroups;
  projects: readonly ProjectRef[];
}) {
  return (
    <SettingsSection title="Projects">
      <SettingsCard>
        {projects.length === 0 ? (
          <SettingsRow label="No projects yet" hint="Projects you add in Paseo appear here." />
        ) : (
          projects.map((project) => (
            <ProjectAssignmentRow key={project.key} project={project} editor={editor} />
          ))
        )}
      </SettingsCard>
    </SettingsSection>
  );
}
