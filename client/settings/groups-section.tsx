import type { PluginTheme } from "@getpaseo/plugin";
import { SettingsCard, SettingsRow, SettingsSection, useToast } from "@getpaseo/plugin/client/ui";
import { useEffect, useRef, useState } from "react";
import type { View } from "react-native";
import type { GroupDocument } from "../../shared/settings";
import {
  createGroup,
  deleteGroup,
  deleteWarning,
  GENERAL_NAME,
  groupNameError,
  listedProjectCount,
  moveGroup,
  newGroupId,
  projectCountLabel,
  renameGroup,
  storedAssignmentCount,
} from "../model/group-edits";
import { ConfirmModal } from "../ui/confirm-modal";
import { CreateGroupRow } from "./create-group-row";
import { GroupRow, type Direction, type RenameDraft } from "./group-row";
import { SaveFailedRow } from "./save-failed-row";
import { useFocusAfterSave } from "./use-focus-after-save";

export interface EditableGroups {
  values: GroupDocument;
  saving: boolean;
  saveError: string | null;
  save(next: GroupDocument): Promise<boolean>;
  reload(): void;
}

export function GroupsSection({
  editor,
  projects,
  theme,
  compact,
}: {
  editor: EditableGroups;
  projects: readonly string[];
  theme: PluginTheme;
  compact: boolean;
}) {
  const { values, saving, save } = editor;
  const { groups } = values;
  const [rename, setRename] = useState<RenameDraft | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const toast = useToast();
  const arrows = useRef(new Map<string, View>());
  const focusWhenSaved = useFocusAfterSave(saving, groups);
  const deleting = groups.find((group) => group.id === deletingId);

  useEffect(() => {
    if (!rename || groups.some((group) => group.id === rename.id)) return;
    setRename(null);
    toast.show("That group was deleted on another device.");
  }, [groups, rename, toast]);

  function arrowRef(id: string, direction: Direction) {
    return (view: View | null) => {
      if (view) arrows.current.set(`${id}:${direction}`, view);
      else arrows.current.delete(`${id}:${direction}`);
    };
  }

  function move(id: string, direction: Direction) {
    const offset = direction === "up" ? -1 : 1;
    const landing = groups.findIndex((group) => group.id === id) + offset;
    const atEnd = direction === "up" ? landing === 0 : landing === groups.length - 1;
    const other = direction === "up" ? "down" : "up";
    focusWhenSaved(() => arrows.current.get(`${id}:${atEnd ? other : direction}`));
    void save(moveGroup(values, id, offset));
  }

  async function submitRename() {
    if (!rename || saving) return;
    const current = groups.find((group) => group.id === rename.id);
    if (!current || rename.draft.trim() === current.name) return setRename(null);
    const error = groupNameError(rename.draft, groups, rename.id);
    if (error) return setRename({ ...rename, error });
    if (await save(renameGroup(values, rename.id, rename.draft))) setRename(null);
  }

  function requestDelete(id: string) {
    if (storedAssignmentCount(values, id) === 0) void save(deleteGroup(values, id));
    else setDeletingId(id);
  }

  function confirmDelete(id: string) {
    setDeletingId(null);
    void save(deleteGroup(values, id));
  }

  return (
    <SettingsSection title="Groups">
      <SettingsCard>
        {editor.saveError ? (
          <SaveFailedRow key="save-failed" error={editor.saveError} onReload={editor.reload} />
        ) : null}
        {groups.map((group, index) => (
          <GroupRow
            key={group.id}
            group={group}
            hint={projectCountLabel(listedProjectCount(values, projects, group.id))}
            isFirst={index === 0}
            isLast={index === groups.length - 1}
            rename={rename?.id === group.id ? rename : null}
            disabled={saving}
            theme={theme}
            compact={compact}
            arrowRef={(direction) => arrowRef(group.id, direction)}
            onMove={(direction) => move(group.id, direction)}
            onStartRename={() => setRename({ id: group.id, draft: group.name, error: null })}
            onDraftChange={(draft) => setRename({ id: group.id, draft, error: null })}
            onSubmitRename={() => void submitRename()}
            onCancelRename={() => setRename(null)}
            onDelete={() => requestDelete(group.id)}
          />
        ))}
        <SettingsRow
          key="general"
          label={GENERAL_NAME}
          hint="Every project that isn't in another group. Always last."
        />
        <CreateGroupRow
          key="create"
          groups={groups}
          saving={saving}
          onCreate={(name) => save(createGroup(values, name, newGroupId()))}
          theme={theme}
          compact={compact}
        />
      </SettingsCard>
      <ConfirmModal
        open={Boolean(deleting)}
        title={`Delete "${deleting?.name ?? ""}"?`}
        body={deleting ? deleteWarning(storedAssignmentCount(values, deleting.id)) : ""}
        confirmLabel="Delete group"
        onConfirm={() => deleting && confirmDelete(deleting.id)}
        onClose={() => setDeletingId(null)}
        theme={theme}
        compact={compact}
      />
    </SettingsSection>
  );
}
