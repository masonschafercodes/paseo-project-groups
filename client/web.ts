import {
  Platform,
  type NativeSyntheticEvent,
  type PressableProps,
  type TargetedEvent,
} from "react-native";

// React Native Web forwards aria-current to the DOM, but React Native's types omit it.
declare module "react-native" {
  interface PressableProps {
    "aria-current"?: boolean | undefined;
  }
}

export function currentItemProps(
  isCurrent: boolean,
): Pick<PressableProps, "aria-current" | "aria-selected"> {
  if (Platform.OS !== "web") return { "aria-selected": isCurrent };
  return { "aria-current": isCurrent || undefined };
}

export function isKeyboardFocus(event: NativeSyntheticEvent<TargetedEvent>): boolean {
  if (Platform.OS !== "web") return true;
  const target = event.target as unknown as { matches?(selector: string): boolean };
  return target.matches?.(":focus-visible") ?? true;
}
