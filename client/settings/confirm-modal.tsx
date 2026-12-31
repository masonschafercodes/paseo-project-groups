import type { PluginTheme } from "@getpaseo/plugin";
import { Modal } from "@getpaseo/plugin/client/ui";
import { Text, View } from "react-native";
import { TextButton } from "../ui/text-button";

export function ConfirmModal({
  open,
  title,
  body,
  confirmLabel,
  onConfirm,
  onClose,
  theme,
  compact,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  theme: PluginTheme;
  compact: boolean;
}) {
  return (
    <Modal title={title} open={open} onOpenChange={(next) => (next ? null : onClose())}>
      <Modal.Content>
        <Text style={{ color: theme.colors.foreground, fontSize: theme.fontSize?.sm ?? 12 }}>
          {body}
        </Text>
        <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 16 }}>
          <TextButton label="Cancel" onPress={onClose} theme={theme} compact={compact} />
          <TextButton
            label={confirmLabel}
            color={theme.colors.statusDanger}
            onPress={onConfirm}
            theme={theme}
            compact={compact}
          />
        </View>
      </Modal.Content>
    </Modal>
  );
}
