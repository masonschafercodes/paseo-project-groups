import type { PluginTheme } from "@getpaseo/plugin";
import { SettingsRow } from "@getpaseo/plugin/client/ui";
import { useRef, useState } from "react";
import { View, type TextInput } from "react-native";
import type { Group } from "../../shared/settings";
import { groupNameError } from "../model/group-edits";
import { TextButton } from "../ui/text-button";
import { NameInput } from "./name-input";
import { useFocusAfterSave } from "./use-focus-after-save";

export function CreateGroupRow({
  groups,
  saving,
  onCreate,
  theme,
  compact,
}: {
  groups: readonly Group[];
  saving: boolean;
  onCreate: (name: string) => Promise<boolean>;
  theme: PluginTheme;
  compact: boolean;
}) {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const input = useRef<TextInput>(null);
  const focusWhenSaved = useFocusAfterSave(saving, groups);

  async function submit() {
    if (saving) return;
    const problem = groupNameError(draft, groups);
    setError(problem);
    if (problem) return;
    focusWhenSaved(() => input.current);
    if (await onCreate(draft)) setDraft("");
  }

  return (
    <SettingsRow label="New group" error={error}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <NameInput
          ref={input}
          label="Group name"
          placeholder="Group name"
          value={draft}
          onChange={(value) => {
            setDraft(value);
            setError(null);
          }}
          onSubmit={() => void submit()}
          editable={!saving}
          theme={theme}
        />
        <TextButton
          label="Add"
          onPress={() => void submit()}
          disabled={saving}
          theme={theme}
          compact={compact}
        />
      </View>
    </SettingsRow>
  );
}
