import type { PluginTheme } from "@getpaseo/plugin";
import { SettingsRow } from "@getpaseo/plugin/client/ui";
import type { Ref } from "react";
import { View } from "react-native";
import type { Group } from "../../shared/settings";
import { IconButton } from "../ui/icon-button";
import { TextButton } from "../ui/text-button";
import { NameInput } from "./name-input";

export interface RenameDraft {
  id: string;
  draft: string;
  error: string | null;
}

export type Direction = "up" | "down";

interface GroupRowProps {
  group: Group;
  hint: string;
  isFirst: boolean;
  isLast: boolean;
  rename: RenameDraft | null;
  disabled: boolean;
  theme: PluginTheme;
  compact: boolean;
  arrowRef(direction: Direction): Ref<View>;
  onMove(direction: Direction): void;
  onStartRename(): void;
  onDraftChange(draft: string): void;
  onSubmitRename(): void;
  onCancelRename(): void;
  onDelete(): void;
}

const controlsStyle = { flexDirection: "row", alignItems: "center", gap: 4 } as const;

export function GroupRow(props: GroupRowProps) {
  const { group, hint, rename, theme, compact, disabled } = props;
  return (
    <SettingsRow label={group.name} hint={hint} error={rename?.error}>
      {rename ? (
        <View style={[controlsStyle, { gap: 12 }]}>
          <NameInput
            label={`New name for ${group.name}`}
            value={rename.draft}
            onChange={props.onDraftChange}
            onSubmit={props.onSubmitRename}
            editable={!disabled}
            theme={theme}
            autoFocus
          />
          <TextButton
            label="Save"
            onPress={props.onSubmitRename}
            disabled={disabled}
            theme={theme}
            compact={compact}
          />
          <TextButton
            label="Cancel"
            onPress={props.onCancelRename}
            disabled={disabled}
            theme={theme}
            compact={compact}
          />
        </View>
      ) : (
        <View style={controlsStyle}>
          <IconButton
            ref={props.arrowRef("up")}
            icon="ArrowUp"
            label={`Move ${group.name} up`}
            disabled={disabled || props.isFirst}
            onPress={() => props.onMove("up")}
            theme={theme}
            compact={compact}
          />
          <IconButton
            ref={props.arrowRef("down")}
            icon="ArrowDown"
            label={`Move ${group.name} down`}
            disabled={disabled || props.isLast}
            onPress={() => props.onMove("down")}
            theme={theme}
            compact={compact}
          />
          <IconButton
            icon="Pencil"
            label={`Rename ${group.name}`}
            disabled={disabled}
            onPress={props.onStartRename}
            theme={theme}
            compact={compact}
          />
          <IconButton
            icon="Trash2"
            label={`Delete ${group.name}`}
            disabled={disabled}
            onPress={props.onDelete}
            theme={theme}
            compact={compact}
          />
        </View>
      )}
    </SettingsRow>
  );
}
