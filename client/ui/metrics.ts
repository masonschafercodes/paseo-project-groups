import type { PluginTheme } from "@getpaseo/plugin";
import type { PluginSidebarViewProps } from "@getpaseo/plugin/client";

export const ROW_PADDING = 12;
export const SLOT_SIZE = 16;
export const SLOT_GAP = 8;

export interface Metrics {
  compact: boolean;
  rowHeight: number;
  actionWidth: number;
  alwaysShowActions: boolean;
  primaryText: { fontSize: number; lineHeight: number };
  secondaryText: { fontSize: number; lineHeight: number };
}

export function sidebarMetrics(
  theme: PluginTheme,
  layout: PluginSidebarViewProps["layout"],
): Metrics {
  const primary = theme.fontSize?.base ?? 14;
  const secondary = theme.fontSize?.sm ?? 12;
  const alwaysShowActions = layout.compact || layout.platform !== "web";
  return {
    compact: layout.compact,
    rowHeight: layout.compact ? 44 : 32,
    actionWidth: alwaysShowActions ? 44 : 24,
    alwaysShowActions,
    primaryText: { fontSize: primary, lineHeight: primary + 6 },
    secondaryText: { fontSize: secondary, lineHeight: secondary + 4 },
  };
}

export function focusRing(theme: PluginTheme) {
  return { outlineColor: theme.colors.accent, outlineOffset: -2 };
}
