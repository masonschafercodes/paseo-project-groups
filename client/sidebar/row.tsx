import { useState, type ReactNode } from "react";
import {
  Pressable,
  Text,
  View,
  type NativeSyntheticEvent,
  type PressableProps,
  type TargetedEvent,
} from "react-native";
import { DecorativeIcon } from "../ui/decorative-icon";
import { focusRing, ROW_PADDING, SLOT_GAP, SLOT_SIZE } from "../ui/metrics";
import { isKeyboardFocus } from "../web";
import { useSidebar } from "./context";
import { unlessGuarded } from "./press-guard";

export interface RowAction {
  icon: string;
  label: string;
  onPress: () => void;
  pending?: boolean;
  alwaysVisible?: boolean;
}

interface RowProps extends Pick<PressableProps, "aria-expanded" | "aria-selected" | "aria-current"> {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  leading?: ReactNode;
  reservesLeading?: boolean;
  children: ReactNode;
  count?: string | null;
  status?: ReactNode;
  actions?: RowAction[];
  filled?: boolean;
  marked?: boolean;
  paddingVertical?: number;
}

export function Row({
  label,
  onPress,
  disabled = false,
  leading,
  reservesLeading = true,
  children,
  count,
  status,
  actions = [],
  filled = false,
  marked = false,
  paddingVertical = 0,
  ...accessibility
}: RowProps) {
  const { theme, metrics } = useSidebar();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const showsActions =
    hovered ||
    focused ||
    metrics.alwaysShowActions ||
    actions.some((action) => action.alwaysVisible || action.pending);
  const pointerHandlers = {
    onHoverIn: () => setHovered(true),
    onHoverOut: () => setHovered(false),
    onFocus: (event: NativeSyntheticEvent<TargetedEvent>) => setFocused(isKeyboardFocus(event)),
    onBlur: () => setFocused(false),
  };
  const highlighted = !disabled && (filled || hovered || pressed);
  return (
    <View style={{ backgroundColor: highlighted ? theme.colors.surface2 : undefined }}>
      <Pressable
        {...accessibility}
        {...pointerHandlers}
        accessibilityRole="button"
        accessibilityLabel={label}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={unlessGuarded(onPress)}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        style={[
          {
            minHeight: metrics.rowHeight,
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: ROW_PADDING,
            paddingVertical,
            opacity: pressed ? 0.7 : 1,
          },
          focusRing(theme),
        ]}
      >
        {reservesLeading ? (
          <View style={{ width: SLOT_SIZE, marginRight: SLOT_GAP, alignItems: "center" }}>
            {leading}
          </View>
        ) : null}
        <View style={{ flex: 1, minWidth: 0 }}>{children}</View>
        {count ? (
          <Text
            style={{
              ...metrics.secondaryText,
              color: theme.colors.foregroundMuted,
              marginLeft: 4,
            }}
          >
            {count}
          </Text>
        ) : null}
        {showsActions ? <View style={{ width: metrics.actionWidth * actions.length }} /> : null}
        <View style={{ width: SLOT_SIZE, marginLeft: 4, alignItems: "center" }}>{status}</View>
      </Pressable>
      {actions.map((action, index) => (
        <Pressable
          key={action.icon}
          {...pointerHandlers}
          accessibilityRole="button"
          accessibilityLabel={action.label}
          aria-disabled={action.pending}
          disabled={action.pending}
          onPress={unlessGuarded(action.onPress)}
          style={[
            {
              position: "absolute",
              top: 0,
              bottom: 0,
              right: ROW_PADDING + SLOT_SIZE + metrics.actionWidth * (actions.length - 1 - index),
              width: metrics.actionWidth,
              alignItems: "center",
              justifyContent: "center",
              opacity: action.pending ? 0.5 : showsActions ? 1 : 0,
              pointerEvents: showsActions ? "auto" : "none",
            },
            focusRing(theme),
          ]}
        >
          <DecorativeIcon
            name={action.icon}
            size={14}
            color={hovered ? theme.colors.foreground : theme.colors.foregroundMuted}
          />
        </Pressable>
      ))}
      {marked ? (
        <View
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            width: 2,
            backgroundColor: theme.colors.accent,
          }}
        />
      ) : null}
    </View>
  );
}
