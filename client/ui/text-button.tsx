import type { PluginTheme } from "@getpaseo/plugin";
import { Pressable, Text } from "react-native";
import { focusRing } from "./metrics";

export function TextButton({
  label,
  onPress,
  theme,
  compact,
  disabled = false,
  color = theme.colors.foreground,
}: {
  label: string;
  onPress: () => void;
  theme: PluginTheme;
  compact: boolean;
  disabled?: boolean;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={[
        { minHeight: compact ? 44 : 28, justifyContent: "center", opacity: disabled ? 0.4 : 1 },
        focusRing(theme),
      ]}
    >
      <Text style={{ color, fontWeight: "600", fontSize: theme.fontSize?.sm ?? 12 }}>{label}</Text>
    </Pressable>
  );
}
