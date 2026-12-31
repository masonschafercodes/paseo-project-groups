import { describe, expect, it } from "vitest";
import { groupSettings, type GroupDocument } from "../../shared/settings";
import {
  assignProject,
  assignedGroupId,
  createGroup,
  deleteGroup,
  deleteWarning,
  groupNameError,
  listedProjectCount,
  moveGroup,
  renameGroup,
  storedAssignmentCount,
} from "./group-edits";

const groupDocument: GroupDocument = {
  groups: [
    { id: "a", name: "Alpha" },
    { id: "b", name: "Beta" },
  ],
  assignments: { "h/1": "a", "h/2": "a", "h/3": "b", "h/4": "gone" },
};

describe("groupNameError", () => {
  it.each([
    ["   ", "Enter a group name."],
    ["x".repeat(41), "Use 40 characters or fewer."],
    [" ALPHA ", 'You already have a group called "Alpha".'],
    ["general", "General is already used for unassigned projects."],
    ["x".repeat(40), null],
    ["Gamma", null],
  ])("checks %j", (name, expected) => {
    expect(groupNameError(name, groupDocument.groups)).toBe(expected);
  });

  it("lets a group change the case of its own name", () => {
    expect(groupNameError("ALPHA", groupDocument.groups, "a")).toBeNull();
  });
});

describe("group edits", () => {
  it("adds a trimmed group last", () => {
    expect(createGroup(groupDocument, " Gamma ", "c").groups.at(-1)).toEqual({ id: "c", name: "Gamma" });
  });

  it("renames without touching assignments", () => {
    const renamed = renameGroup(groupDocument, "a", "Apex");
    expect(renamed.groups[0]).toEqual({ id: "a", name: "Apex" });
    expect(renamed.assignments).toEqual(groupDocument.assignments);
  });

  it("deletes a group with its assignments", () => {
    const deleted = deleteGroup(groupDocument, "a");
    expect(deleted.groups.map((group) => group.id)).toEqual(["b"]);
    expect(deleted.assignments).toEqual({ "h/3": "b", "h/4": "gone" });
  });

  it("moves a group and stops at the ends", () => {
    expect(moveGroup(groupDocument, "b", -1).groups.map((group) => group.id)).toEqual(["b", "a"]);
    expect(moveGroup(groupDocument, "a", -1)).toBe(groupDocument);
    expect(moveGroup(groupDocument, "b", 1)).toBe(groupDocument);
  });

  it("assigns and unassigns a project", () => {
    expect(assignProject(groupDocument, "h/1", "b").assignments["h/1"]).toBe("b");
    expect(assignProject(groupDocument, "h/1", null).assignments).not.toHaveProperty("h/1");
  });
});

describe("membership", () => {
  it("treats missing and dangling assignments as General", () => {
    expect(assignedGroupId(groupDocument, "h/1")).toBe("a");
    expect(assignedGroupId(groupDocument, "h/4")).toBeNull();
    expect(assignedGroupId(groupDocument, "h/9")).toBeNull();
  });

  it("counts stored and listed projects separately", () => {
    expect(storedAssignmentCount(groupDocument, "a")).toBe(2);
    expect(listedProjectCount(groupDocument, ["h/1"], "a")).toBe(1);
  });

  it("words the delete warning by count", () => {
    expect(deleteWarning(1)).toMatch(/^Its project moves to General/);
    expect(deleteWarning(3)).toMatch(/^Its 3 projects move to General/);
  });
});

describe("group settings", () => {
  it("start without groups or assignments", () => {
    expect(groupSettings.schema.parse({})).toEqual({ groups: [], assignments: {} });
  });
});
