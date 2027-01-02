// This entry point is embedded only in the separate screenshot simulator app.
import { File, Paths } from "expo-file-system";
import Storage from "expo-sqlite/kv-store";
import { Appearance } from "react-native";

import type { Album, AlbumRating, HistoryEntry, Project } from "@/core/types";
import { ApiError } from "@/core/client";
import { albumsClient } from "@/data/query-client";
import catalog from "./catalog.json";

const projectNames = ["needle-club", "sunday-sides"];
const history: HistoryEntry[] = catalog.map((record, index) => {
  const slug = record.title.toLowerCase().replaceAll(" ", "-");
  const album: Album = {
    uuid: slug,
    slug,
    name: record.title,
    artist: record.artist,
    artistOrigin: null,
    releaseDate: String(record.year),
    genres: [record.genre],
    subGenres: slug === "night-measure" ? ["synth-pop"] : [],
    images: [{ url: new File(Paths.bundle, "LinerDemoArt", slug + ".jpg").uri, width: 1024, height: 1024 }],
    globalReviewsUrl: null,
    wikipediaUrl: null,
    // Fictional catalog IDs let the stock listening controls render for these records.
    spotifyId: "demo-" + slug,
    appleMusicId: null,
    tidalId: null,
    amazonMusicId: null,
    youtubeMusicId: null,
    qobuzId: null,
    deezerId: null,
  };
  return {
    position: index + 1,
    album,
    rating: record.rating as AlbumRating,
    review: record.review ?? null,
    generatedAt: new Date(Date.UTC(2026, 10, index + 2, 12)).toISOString(),
    globalRating: record.average,
    revealedAlbum: true,
  };
});

albumsClient.getProject = async (id): Promise<Project> => {
  const projectIndex = projectNames.indexOf(id);
  if (projectIndex < 0) throw new ApiError("not-found", "Unknown screenshot project", { status: 404 });
  const entries = projectIndex === 0 ? history : history.slice(0, 8);
  return {
    name: id,
    shareableUrl: null,
    paused: false,
    updateFrequency: "dailyWithWeekends",
    currentAlbum: entries.at(-1)!.album,
    currentAlbumNotes: null,
    history: entries,
  };
};
albumsClient.getAlbumStats = async () => ({
  albums: history.map(({ album, globalRating }) => ({
    name: album.name, artist: album.artist, slug: album.slug, spotifyId: album.spotifyId,
    averageRating: globalRating!, votes: 1248, controversialScore: null,
  })),
});

// Persisted image paths contain the simulator's install UUID. Rebuild the cache on launch.
Storage.removeItemSync("liner.queryCache");
Storage.setItemSync("liner.projectId", JSON.stringify(projectNames));
Storage.setItemSync("liner.historySort", JSON.stringify("newest"));
Appearance.setColorScheme("light");

require("expo-router/entry");
