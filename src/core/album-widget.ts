import { currentAlbumNumber } from "./history";
import { projectLabel } from "./projects";
import type { Project } from "./types";

export type AlbumWidgetProps = {
  heading: string;
  title: string;
  subtitle: string;
  recent: string;
  /** Omit until cached. WidgetKit stores these values in a property list. */
  cover?: string;
};

export const emptyWidget: AlbumWidgetProps = {
  heading: "Next listen",
  title: "Connect a project",
  subtitle: "Open the app to get started.",
  recent: "",
};

export function albumWidgetProps(id: string | null, project?: Project): AlbumWidgetProps {
  if (!id) return emptyWidget;
  const album = project?.currentAlbum;
  const number = project && currentAlbumNumber(project);
  const last = project?.history.findLast((entry) => typeof entry.rating === "number");
  return {
    heading: project?.paused ? "Project paused" : number ? `Album ${number}` : "Next listen",
    title: album?.name ?? (project ? "Waiting for an album" : "Open the app to refresh"),
    subtitle: album?.artist ?? projectLabel(id),
    recent: last ? `Last rated · ${last.rating}/5 · ${last.album.name}` : "",
  };
}
