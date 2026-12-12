import { expect, it } from "vitest";
import raw from "./__fixtures__/live-project.json";
import { albumWidgetProps, emptyWidget } from "./album-widget";
import { normalizeProject } from "./normalize";

it("omits the cover from native widget defaults and snapshots until a file is cached", () => {
  expect(emptyWidget).not.toHaveProperty("cover");
  expect(albumWidgetProps("club", normalizeProject(raw))).not.toHaveProperty("cover");
});

it("uses the revealed assignment and the latest numeric rating from the selected project", () => {
  const project = normalizeProject(raw);
  const lastRated = project.history.findLast((entry) => typeof entry.rating === "number");
  expect(albumWidgetProps("club", project)).toMatchObject({
    title: "Bryter Layter",
    subtitle: "Nick Drake",
    heading: "Project paused",
    recent: lastRated ? `Last rated · ${lastRated.rating}/5 · ${lastRated.album.name}` : "",
  });
  expect(albumWidgetProps("club", { ...project, paused: false, currentAlbum: null }).title).toBe("Waiting for an album");
  expect(albumWidgetProps(null)).toEqual(emptyWidget);
  expect(albumWidgetProps("another").title).toBe("Open the app to refresh");
});
