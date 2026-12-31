import { SettingsAction } from "@getpaseo/plugin/client/ui";

export function SaveFailedRow({ error, onReload }: { error: string; onReload: () => void }) {
  return (
    <SettingsAction
      label="Change not saved"
      hint={error}
      actionLabel="Reload groups"
      onPress={onReload}
    />
  );
}
