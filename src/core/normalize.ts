import type { Album, AlbumImage, AlbumRating, AlbumStatEntry, AlbumStats, HistoryEntry, Project } from "./types";

/**
 * Turns raw API JSON into the app's types. The API is third-party and loosely
 * typed (tidalId arrives as a number, subGenres can be null, fields have come
 * and gone), so everything is checked here once instead of at every use.
 * Anything malformed enough to be unusable throws an `InvalidResponseError`.
 */

export class InvalidResponseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidResponseError";
  }
}

type Json = Record<string, unknown>;

const isObject = (value: unknown): value is Json =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const str = (value: unknown): string | null =>
  typeof value === "string" && value.length > 0 ? value : typeof value === "number" ? String(value) : null;

const strings = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((v): v is string => typeof v === "string" && v.length > 0) : [];

const num = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);

function normalizeImages(value: unknown): AlbumImage[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(isObject)
    .map((img) => ({ url: str(img.url) ?? "", width: num(img.width) ?? 0, height: num(img.height) ?? 0 }))
    .filter((img) => img.url.startsWith("http"))
    .sort((a, b) => b.width - a.width);
}

export function normalizeAlbum(value: unknown): Album | null {
  if (!isObject(value)) return null;
  const name = str(value.name);
  const artist = str(value.artist);
  if (!name || !artist) return null;
  const slug = str(value.slug) ?? slugify(`${artist} ${name}`);
  return {
    uuid: str(value.uuid) ?? slug,
    name,
    slug,
    artist,
    artistOrigin: str(value.artistOrigin),
    releaseDate: str(value.releaseDate) ?? "",
    genres: strings(value.genres),
    subGenres: strings(value.subGenres),
    images: normalizeImages(value.images),
    globalReviewsUrl: str(value.globalReviewsUrl),
    wikipediaUrl: str(value.wikipediaUrl),
    spotifyId: str(value.spotifyId),
    appleMusicId: str(value.appleMusicId),
    tidalId: str(value.tidalId),
    amazonMusicId: str(value.amazonMusicId),
    youtubeMusicId: str(value.youtubeMusicId),
    qobuzId: str(value.qobuzId),
    deezerId: str(value.deezerId),
  };
}

export function normalizeRating(value: unknown): AlbumRating {
  if (value === "did-not-listen") return "did-not-listen";
  const n = typeof value === "string" ? Number(value) : value;
  if (n === 1 || n === 2 || n === 3 || n === 4 || n === 5) return n;
  return null;
}

function normalizeHistoryEntry(value: unknown, index: number): HistoryEntry | null {
  if (!isObject(value)) return null;
  const album = normalizeAlbum(value.album);
  const generatedAt = str(value.generatedAt);
  if (!album || !generatedAt || Number.isNaN(Date.parse(generatedAt))) return null;
  return {
    position: index + 1,
    album,
    rating: normalizeRating(value.rating),
    review: str(value.review)?.trim() || null,
    generatedAt,
    globalRating: num(value.globalRating),
    revealedAlbum: value.revealedAlbum === true,
  };
}

export function normalizeProject(value: unknown, requestedId?: string): Project {
  if (!isObject(value)) throw new InvalidResponseError("Project response was not an object");
  // The live endpoint omits the private name from public share responses.
  const name = str(value.name) ?? (Array.isArray(value.history) && "currentAlbum" in value ? requestedId : undefined);
  if (!name) throw new InvalidResponseError("Project response had no name");
  // The API sends history oldest first; the sort is only a safety net, with
  // API position breaking ties so numbering and order always agree.
  const history = Array.isArray(value.history)
    ? value.history
        .map(normalizeHistoryEntry)
        .filter((e): e is HistoryEntry => e !== null)
        .sort((a, b) => Date.parse(a.generatedAt) - Date.parse(b.generatedAt) || a.position - b.position)
    : [];
  // Group members get their schedule from the group, and the live API only
  // sends `paused` there.
  const group = isObject(value.group) ? value.group : {};
  return {
    name,
    shareableUrl: str(value.shareableUrl),
    paused: value.paused === true || group.paused === true,
    updateFrequency: str(value.updateFrequency) ?? str(group.updateFrequency) ?? "daily",
    currentAlbum: normalizeAlbum(value.currentAlbum),
    currentAlbumNotes: str(value.currentAlbumNotes)?.trim() || null,
    history,
  };
}

function normalizeStatEntry(value: unknown): AlbumStatEntry | null {
  if (!isObject(value)) return null;
  const slug = str(value.slug);
  const name = str(value.name);
  const averageRating = num(value.averageRating);
  if (!slug || !name || averageRating === null) return null;
  return {
    name,
    artist: str(value.artist) ?? "",
    slug,
    spotifyId: str(value.spotifyId),
    averageRating,
    votes: num(value.votes) ?? 0,
    controversialScore: num(value.controversialScore),
  };
}

export function normalizeAlbumStats(value: unknown): AlbumStats {
  if (!isObject(value) || !Array.isArray(value.albums)) {
    throw new InvalidResponseError("Album stats response had no albums array");
  }
  return { albums: value.albums.map(normalizeStatEntry).filter((e): e is AlbumStatEntry => e !== null) };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
