import type { PluginTheme } from "@getpaseo/plugin";
import { TextInput } from "@getpaseo/plugin/client/ui";
import type { Ref } from "react";
import type { TextInput as NativeTextInput } from "react-native";

export function NameInput({
  label,
  value,
  onChange,
  onSubmit,
  editable,
  theme,
  autoFocus = false,
  placeholder,
  ref,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  editable: boolean;
  theme: PluginTheme;
  autoFocus?: boolean;
  placeholder?: string;
  ref?: Ref<NativeTextInput>;
}) {
  return (
    <TextInput
      ref={ref}
      accessibilityLabel={label}
      value={value}
      onChangeText={onChange}
      onSubmitEditing={onSubmit}
      blurOnSubmit={false}
      editable={editable}
      autoFocus={autoFocus}
      placeholder={placeholder}
      placeholderTextColor={theme.colors.foregroundMuted}
      style={{
        width: 180,
        flexShrink: 1,
        minHeight: 32,
        paddingHorizontal: 8,
        borderWidth: 1,
        borderRadius: 6,
        borderColor: theme.colors.border,
        color: theme.colors.foreground,
        fontSize: theme.fontSize?.sm ?? 12,
      }}
    />
  );
}
