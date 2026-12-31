import { describe, expect, it } from "vitest";
import {
  compareProjects,
  comparePinned,
  compareWorkspaces,
  displayTitle,
  isListed,
} from "./ordering";

function workspace(id: string, createdAt: string | null, title: string | null = id) {
  return { id, name: "", title, createdAt, pinnedAt: createdAt };
}

describe("ordering", () => {
  it("lists workspaces newest first with unknown dates last", () => {
    const sorted = [
      workspace("unknown", null),
      workspace("old", "2026-01-01T00:00:00Z"),
      workspace("new", "2026-02-01T00:00:00Z"),
    ].sort(compareWorkspaces);
    expect(sorted.map((item) => item.id)).toEqual(["new", "old", "unknown"]);
  });

  it("breaks ties by title then id", () => {
    const date = "2026-01-01T00:00:00Z";
    const sorted = [
      workspace("2", date, "b"),
      workspace("3", date, "a"),
      workspace("1", date, "b"),
    ].sort(compareWorkspaces);
    expect(sorted.map((item) => item.id)).toEqual(["3", "1", "2"]);
  });

  it("lists pins oldest first", () => {
    const sorted = [
      workspace("later", "2026-02-01T00:00:00Z"),
      workspace("earlier", "2026-01-01T00:00:00Z"),
    ].sort(comparePinned);
    expect(sorted.map((item) => item.id)).toEqual(["earlier", "later"]);
  });

  it("orders projects by name ignoring case", () => {
    const projects = ["storefront", "Markdown-kit", "booking-api"].map((displayName) => ({
      displayName,
      rootPath: "",
    }));
    expect(projects.sort(compareProjects).map((item) => item.displayName)).toEqual([
      "booking-api",
      "Markdown-kit",
      "storefront",
    ]);
  });

  it("falls back from a blank title", () => {
    expect(displayTitle({ title: " ", name: "branch" })).toBe("branch");
    expect(displayTitle({ title: null, name: "" })).toBe("Untitled workspace");
  });

  it("hides background workspaces unless active", () => {
    expect(isListed({ background: true }, false)).toBe(false);
    expect(isListed({ background: true }, true)).toBe(true);
    expect(isListed({ background: false }, false)).toBe(true);
  });
});
