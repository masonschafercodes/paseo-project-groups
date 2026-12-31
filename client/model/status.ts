import type { PluginTheme, WorkspaceIndicator } from "@getpaseo/plugin";

interface StatusAppearance {
  icon: string | null;
  color: keyof PluginTheme["colors"] | null;
  spoken: string;
}

export const STATUS: Record<WorkspaceIndicator, StatusAppearance> = {
  needs_input: { icon: "CircleAlert", color: "statusWarning", spoken: "needs input" },
  failed: { icon: "CircleX", color: "statusDanger", spoken: "failed" },
  attention: { icon: "CircleCheck", color: "statusSuccess", spoken: "ready to review" },
  running: { icon: "LoaderCircle", color: "accent", spoken: "working" },
  waiting: { icon: "Clock", color: "foregroundMuted", spoken: "waiting" },
  done: { icon: null, color: null, spoken: "done" },
};

const ROLLUP_PRIORITY: readonly WorkspaceIndicator[] = [
  "needs_input",
  "failed",
  "attention",
  "running",
  "waiting",
];

export type IndicatorCounts = Partial<Record<WorkspaceIndicator, number>>;

export interface Rollup {
  indicator: WorkspaceIndicator;
  count: number;
}

export function rollup(counts: readonly IndicatorCounts[]): Rollup | null {
  for (const indicator of ROLLUP_PRIORITY) {
    const count = counts.reduce((total, entry) => total + (entry[indicator] ?? 0), 0);
    if (count > 0) return { indicator, count };
  }
  return null;
}

export function visibleCount(count: number): string | null {
  if (count < 2) return null;
  return count > 99 ? "99+" : String(count);
}
