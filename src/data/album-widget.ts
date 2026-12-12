import { useIsRestoring } from "@tanstack/react-query";
import { Directory, File } from "expo-file-system";
import { Image } from "expo-image";
import { widgetsDirectory } from "expo-widgets";
import { useEffect } from "react";

import { coverUrl } from "@/core/album";
import { albumWidgetProps } from "@/core/album-widget";
import NextListen from "@/widgets/next-listen";
import { useProject, useProjectId } from "./queries";

/** Publish only the active project's cached query. The widget makes no API requests. */
export function useAlbumWidget() {
  const id = useProjectId();
  const { data: project } = useProject();
  const restoring = useIsRestoring();
  useEffect(() => {
    if (restoring) return;
    let current = true;
    const props = albumWidgetProps(id, project);
    NextListen.updateSnapshot(props);
    const url = project?.currentAlbum && coverUrl(project.currentAlbum, 200);
    async function publishCover() {
      if (!widgetsDirectory) return;
      const directory = new Directory(widgetsDirectory, "liner-covers");
      directory.create({ intermediates: true, idempotent: true });
      if (!url) {
        for (const file of directory.list()) file.delete();
        return;
      }
      let path = await Image.getCachePathAsync(url);
      if (!path) {
        await Image.prefetch(url, "disk");
        path = await Image.getCachePathAsync(url);
      }
      if (!current || !path) return;
      const source = new File(path);
      const cover = new File(directory, source.name);
      if (!cover.exists) source.copy(cover);
      NextListen.updateSnapshot({ ...props, cover: cover.uri });
      for (const file of directory.list()) {
        if (file.uri !== cover.uri) file.delete();
      }
    }
    // The text widget remains usable offline or if an artwork host is unavailable.
    void publishCover().catch(() => {});
    return () => { current = false; };
  }, [id, project, restoring]);
}
