import { useHosts } from "@getpaseo/plugin/client";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { TextButton } from "../ui/text-button";
import { useSidebar } from "./context";

const EMPTY_PROJECTS_DELAY_MS = 2000;

export function MutedMessage({ children }: { children: string }) {
  const { theme, metrics } = useSidebar();
  return (
    <Text style={{ ...metrics.primaryText, color: theme.colors.foregroundMuted, padding: 12 }}>
      {children}
    </Text>
  );
}

export function Notice({
  message,
  actions,
}: {
  message: string;
  actions: { label: string; onPress: () => void }[];
}) {
  const { theme, metrics } = useSidebar();
  return (
    <View style={{ padding: 12 }}>
      <Text style={{ ...metrics.primaryText, color: theme.colors.foreground }}>{message}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: 16 }}>
        {actions.map((action) => (
          <TextButton key={action.label} {...action} theme={theme} compact={metrics.compact} />
        ))}
      </View>
    </View>
  );
}

function LoadingProjects() {
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setWaited(true), EMPTY_PROJECTS_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <MutedMessage>
      {waited ? "No projects yet. Add a project in Paseo to see it here." : "Loading projects…"}
    </MutedMessage>
  );
}

export function EmptyState() {
  const hosts = useHosts();
  if (hosts.length === 0) return <MutedMessage>No host connected.</MutedMessage>;
  if (hosts.some((host) => host.status === "connecting" || host.status === "idle")) {
    return <MutedMessage>Connecting…</MutedMessage>;
  }
  if (hosts.some((host) => host.status === "online")) return <LoadingProjects />;
  return <MutedMessage>Host offline. Projects appear here when it reconnects.</MutedMessage>;
}
