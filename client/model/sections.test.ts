import { describe, expect, it } from "vitest";
import { buildSections, type ProjectEntry } from "./sections";

const project = (key: string): ProjectEntry<string, string> => ({
  key,
  project: key,
  workspaces: [],
  indicators: {},
});
const groupDocument = {
  groups: [
    { id: "a", name: "Alpha" },
    { id: "b", name: "Beta" },
  ],
  assignments: { "h/1": "b", "h/2": "gone" },
};

describe("buildSections", () => {
  it("keeps saved group order, keeps empty groups and puts General last", () => {
    const sections = buildSections(groupDocument, [project("h/1"), project("h/2")], null);
    expect(sections.map((section) => section.name)).toEqual(["Alpha", "Beta", "General"]);
    expect(sections.map((section) => section.projects.map((entry) => entry.key))).toEqual([
      [],
      ["h/1"],
      ["h/2"],
    ]);
  });

  it("hides General when it has nothing", () => {
    const sections = buildSections(groupDocument, [project("h/1")], null);
    expect(sections.map((section) => section.name)).toEqual(["Alpha", "Beta"]);
  });

  it("shows General for workspaces without a project", () => {
    const loose = { workspaces: ["w"], indicators: {} };
    expect(buildSections(groupDocument, [], loose).at(-1)?.withoutProject).toBe(loose);
  });
});
