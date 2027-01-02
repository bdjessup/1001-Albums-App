import { MenuView, type MenuComponentRef } from "@expo/ui/community/menu";
import { Stack } from "expo-router";
import { useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/theme/theme-context";
import { Icon } from "../icon";
import type { HeaderAction, HeaderMenuGroup } from "./header-actions.types";

function IconButton({ action, onPress }: { action: HeaderAction; onPress?: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={action.label}
      accessibilityRole="button"
      android_ripple={{ color: theme.colors.fill, borderless: true, radius: 20 }}
      style={styles.iconButton}
      hitSlop={4}
    >
      <Icon name={action.icon} size={24} color={theme.colors.textSecondary} />
    </Pressable>
  );
}

function MenuButton({ action, menu }: { action: HeaderAction; menu: HeaderMenuGroup[] }) {
  const theme = useTheme();
  const menuRef = useRef<MenuComponentRef>(null);
  return (
    <MenuView
      ref={menuRef}
      colorScheme={theme.scheme}
      // Flat, with a heading row per group: nested groups would hide the choices in submenus.
      actions={menu.flatMap((group) => [
        { title: group.title, titleColor: theme.colors.accent, attributes: { disabled: true } },
        ...group.items.map((item) => ({
          id: item.id,
          title: item.title,
          state: item.selected ? ("on" as const) : ("off" as const),
        })),
      ])}
      onPressAction={({ nativeEvent }) => {
        menu.flatMap((group) => group.items).find((item) => item.id === nativeEvent.event)?.onPress();
      }}
    >
      {/* A Pressable takes the touch from MenuView, so it has to open the menu itself. */}
      <IconButton action={action} onPress={() => menuRef.current?.show()} />
    </MenuView>
  );
}

/**
 * Android: Material 3 top-app-bar action icons with ripples; menus are
 * Material dropdowns (via @expo/ui's menu) with checked items.
 */
export function HeaderActions({ actions }: { actions: HeaderAction[] }) {
  return (
    <Stack.Screen
      options={{
        headerRight: () => (
          <View style={styles.row}>
            {actions.map((action) =>
              action.menu ? (
                <MenuButton key={action.id} action={action} menu={action.menu} />
              ) : (
                <IconButton key={action.id} action={action} onPress={action.onPress} />
              ),
            )}
          </View>
        ),
      }}
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
