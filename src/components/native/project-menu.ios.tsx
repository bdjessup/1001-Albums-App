import { router, Stack } from "expo-router";
import { useVerticalBarEdgeIOS } from "expo-status-bar";
import { useAtomValue, useSetAtom } from "jotai";

import { sfSymbol } from "../icon";
import { projectLabel } from "@/core/projects";
import { selectionHaptic } from "@/data/actions";
import { projectIdsAtom, selectProjectAtom } from "@/data/atoms";

/** iOS: a bar button with a native UIMenu of the followed projects. */
export function ProjectMenu() {
  const verticalBar = useVerticalBarEdgeIOS();
  const projects = useAtomValue(projectIdsAtom);
  const select = useSetAtom(selectProjectAtom);
  if (!projects[0]) return null;
  const active = projectLabel(projects[0]);
  const shortLabel = active.length > 20 ? active.slice(0, 19) + "…" : active;

  return (
    <Stack.Toolbar placement="left">
      <Stack.Toolbar.Menu title="Projects" icon={verticalBar ? sfSymbol("projects") : undefined} accessibilityLabel={`Switch project, ${active}`}>
        <Stack.Toolbar.Label>{shortLabel + " ▾"}</Stack.Toolbar.Label>
        {projects.map((id) => (
          <Stack.Toolbar.MenuAction key={id} isOn={id === projects[0]} onPress={() => {
            selectionHaptic();
            select(id);
          }}>
            {projectLabel(id)}
          </Stack.Toolbar.MenuAction>
        ))}
        <Stack.Toolbar.MenuAction onPress={() => router.push("/connect")}>Add Project</Stack.Toolbar.MenuAction>
      </Stack.Toolbar.Menu>
    </Stack.Toolbar>
  );
}
