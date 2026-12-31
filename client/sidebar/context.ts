import type { PluginTheme } from "@getpaseo/plugin";
import type { PluginSidebarViewProps } from "@getpaseo/plugin/client";
import { createContext, useContext } from "react";
import type { Metrics } from "../ui/metrics";

export interface Sidebar {
  theme: PluginTheme;
  metrics: Metrics;
  activeWorkspaceKey: string | null;
  navigation: PluginSidebarViewProps["navigation"];
  isOpen(section: string): boolean;
  toggle(section: string): void;
  openGroupSettings(): void;
}

export const SidebarContext = createContext<Sidebar | null>(null);

export function useSidebar(): Sidebar {
  const sidebar = useContext(SidebarContext);
  if (!sidebar) throw new Error("Sidebar context is missing");
  return sidebar;
}
