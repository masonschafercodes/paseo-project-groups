import { Icon } from "@getpaseo/plugin/client/ui";
import { View } from "react-native";

export function DecorativeIcon({
  name,
  color,
  size,
}: {
  name: string;
  color: string;
  size: number;
}) {
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants">
      <Icon name={name} size={size} color={color} />
    </View>
  );
}
