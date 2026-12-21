import { describe, expect, it } from "vitest";
import { savedProjects, selectProject } from "./projects";

describe("saved projects", () => {
  it("keeps the existing project when upgrading and remembers the previous selection", () => {
    const initial = savedProjects("My List");
    const following = selectProject(initial, "Another");
    expect(selectProject(following, "my list")).toEqual(["My List", "Another"]);
    expect(initial).toEqual(["My List"]);
  });

  it("keeps a disconnected installation empty", () => {
    expect(savedProjects(null)).toEqual([]);
    expect(savedProjects([])).toEqual([]);
  });
});
