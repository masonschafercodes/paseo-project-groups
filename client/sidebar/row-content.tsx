import { Text, View } from "react-native";
import { STATUS } from "../model/status";
import type { WorkspaceIndicator } from "@getpaseo/plugin";
import { DecorativeIcon } from "../ui/decorative-icon";
import { Spin } from "../ui/spin";
import { useSidebar } from "./context";

export function StatusIcon({ indicator }: { indicator: WorkspaceIndicator }) {
  const { theme } = useSidebar();
  const { icon, color } = STATUS[indicator];
  if (!icon || !color) return null;
  const glyph = <DecorativeIcon name={icon} size={14} color={theme.colors[color]} />;
  return indicator === "running" ? <Spin>{glyph}</Spin> : glyph;
}

export function SectionTitle({
  name,
  open,
  variant,
  muted = false,
}: {
  name: string;
  open: boolean | null;
  variant: "group" | "project";
  muted?: boolean;
}) {
  const { theme, metrics } = useSidebar();
  const isGroup = variant === "group";
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
      <Text
        numberOfLines={1}
        style={{
          ...(isGroup ? metrics.secondaryText : metrics.primaryText),
          flexShrink: 1,
          fontWeight: "600",
          color: isGroup || muted ? theme.colors.foregroundMuted : theme.colors.foreground,
        }}
      >
        {name}
      </Text>
      {open === null ? null : (
        <DecorativeIcon
          name={open ? "ChevronDown" : "ChevronRight"}
          size={12}
          color={theme.colors.foregroundMuted}
        />
      )}
    </View>
  );
}
