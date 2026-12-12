/** The active project is first. Older installations stored just its identifier. */
export function savedProjects(value: string | string[] | null): string[] {
  if (typeof value === "string") return value ? [value] : [];
  return Array.isArray(value) ? value : [];
}

export function selectProject(projects: readonly string[], id: string): string[] {
  const key = id.toLowerCase();
  const existing = projects.find((project) => project.toLowerCase() === key);
  return [existing ?? id, ...projects.filter((project) => project.toLowerCase() !== key)];
}

export const isShareId = (id: string) => /^[a-f\d]{24}$/i.test(id);

export function projectLabel(id: string) {
  return isShareId(id) ? `Shared project · ${id.slice(-6).toUpperCase()}` : id;
}
