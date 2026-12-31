import type { PluginTheme } from "@getpaseo/plugin";
import { useState, type Ref } from "react";
import { Pressable, type View } from "react-native";
import { DecorativeIcon } from "./decorative-icon";
import { focusRing } from "./metrics";

export function IconButton({
  icon,
  label,
  onPress,
  theme,
  compact,
  disabled = false,
  ref,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  theme: PluginTheme;
  compact: boolean;
  disabled?: boolean;
  ref?: Ref<View>;
}) {
  const [hovered, setHovered] = useState(false);
  const highlighted = hovered && !disabled;
  const size = compact ? 44 : 32;
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      onHoverIn={() => setHovered(true)}
      onHoverOut={() => setHovered(false)}
      style={[
        {
          width: size,
          height: size,
          borderRadius: 6,
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.4 : 1,
          backgroundColor: highlighted ? theme.colors.surface2 : undefined,
        },
        focusRing(theme),
      ]}
    >
      <DecorativeIcon
        name={icon}
        size={16}
        color={highlighted ? theme.colors.foreground : theme.colors.foregroundMuted}
      />
    </Pressable>
  );
}
