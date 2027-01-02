import { MenuView, type MenuComponentRef } from "@expo/ui/community/menu";
import { router, Stack } from "expo-router";
import { useAtomValue, useSetAtom } from "jotai";
import { useRef } from "react";
import { Pressable, StyleSheet } from "react-native";

import { projectLabel } from "@/core/projects";
import { selectionHaptic } from "@/data/actions";
import { projectIdsAtom, selectProjectAtom } from "@/data/atoms";
import { useTheme } from "@/theme/theme-context";
import { Icon } from "../icon";
import { AppText } from "../text";

const ADD_PROJECT = "add-project";

/** Android: the active project's name in the top app bar, opening a Material dropdown of the followed projects. */
export function ProjectMenu() {
  const projects = useAtomValue(projectIdsAtom);
  const [activeId] = projects;
  if (!activeId) return null;
  return <Stack.Screen options={{ headerLeft: () => <ProjectMenuButton projects={projects} activeId={activeId} /> }} />;
}

function ProjectMenuButton({ projects, activeId }: { projects: readonly string[]; activeId: string }) {
  const theme = useTheme();
  const select = useSetAtom(selectProjectAtom);
  const menuRef = useRef<MenuComponentRef>(null);
  const active = projectLabel(activeId);

  return (
    <MenuView
      ref={menuRef}
      colorScheme={theme.scheme}
      actions={[
        ...projects.map((id) => ({
          id: `project:${id}`,
          title: projectLabel(id),
          state: id === activeId ? ("on" as const) : ("off" as const),
        })),
        { id: ADD_PROJECT, title: "Add Project" },
      ]}
      onPressAction={({ nativeEvent }) => {
        if (nativeEvent.event === ADD_PROJECT) return router.push("/connect");
        const id = projects.find((project) => `project:${project}` === nativeEvent.event);
        if (!id) return;
        selectionHaptic();
        select(id);
      }}
    >
      {/* A Pressable takes the touch from MenuView, so it has to open the menu itself. */}
      <Pressable
        onPress={() => menuRef.current?.show()}
        accessibilityRole="button"
        accessibilityLabel={`Switch project, ${active}`}
        android_ripple={{ color: theme.colors.fill }}
        style={styles.button}
      >
        <AppText variant="headline" numberOfLines={1} maxFontSizeMultiplier={1.5} style={styles.label}>
          {active}
        </AppText>
        <Icon name="dropdown" size={24} color={theme.colors.textSecondary} />
      </Pressable>
    </MenuView>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
  },
  label: {
    maxWidth: 190,
  },
});
