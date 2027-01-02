import { FieldGroup, ListItem, Switch, Text } from "@expo/ui";
import { useQueryClient } from "@tanstack/react-query";
import * as Application from "expo-application";
import { router, Stack } from "expo-router";
import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { Alert, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { sfSymbol } from "@/components/icon";
import { NativeHost } from "@/components/native/native-host";
import { SettingsChoice } from "@/components/native/settings-choice";
import { tappableRowModifiers } from "@/components/native/settings-row";
import { projectPageUrl, SITE_URL } from "@/core/client";
import { projectLabel } from "@/core/projects";
import { projectKey } from "@/data/queries";
import { STREAMING_SERVICES, isStreamingServiceId, DEFAULT_STREAMING_SERVICE } from "@/core/streaming";
import { openReader, selectionHaptic } from "@/data/actions";
import {
  albumColorsAtom,
  appearanceAtom,
  preferredServiceAtom,
  projectIdAtom,
  removeProjectAtom,
  type AppearancePreference,
} from "@/data/atoms";
import { useTheme } from "@/theme/theme-context";

const APPEARANCE_OPTIONS: readonly { value: AppearancePreference; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const SERVICE_OPTIONS = STREAMING_SERVICES.map((s) => ({ value: s.id, label: s.name }));

/**
 * Settings are built from @expo/ui's universal components: one tree that
 * renders as a SwiftUI Form on iOS and a Material 3 settings list in Jetpack
 * Compose on Android.
 */
export default function SettingsScreen() {
  const theme = useTheme();
  const { left, right, bottom } = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const projectId = useAtomValue(projectIdAtom);
  const removeProject = useSetAtom(removeProjectAtom);
  const [service, setService] = useAtom(preferredServiceAtom);
  const [appearance, setAppearance] = useAtom(appearanceAtom);
  const [albumColors, setAlbumColors] = useAtom(albumColorsAtom);
  const version = `${Application.nativeApplicationVersion ?? "1.0.0"} (${Application.nativeBuildVersion ?? "dev"})`;

  const disconnect = () => projectId &&
    Alert.alert(`Remove ${projectLabel(projectId)} from 1001 Albums Companion?`, "Your ratings stay on 1001 Albums Generator. You can reconnect any time.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Disconnect",
        style: "destructive",
        onPress: () => {
          router.dismissAll();
          removeProject(projectId);
          queryClient.removeQueries({ queryKey: projectKey(projectId), exact: true });
        },
      },
    ]);

  return (
    <>
      {theme.isIOS ? (
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button variant="done" icon={sfSymbol("check")} accessibilityLabel="Done" onPress={() => router.back()}>
            Done
          </Stack.Toolbar.Button>
        </Stack.Toolbar>
      ) : null}
      {/* The Material list adds no system-bar insets of its own; the SwiftUI Form does. */}
      <NativeHost style={[StyleSheet.absoluteFill, !theme.isIOS && { left, right, bottom }]}>
        <FieldGroup>
          <FieldGroup.Section title="Project">
            <ListItem supportingText="Following on 1001 Albums Generator">{projectId ? projectLabel(projectId) : "None"}</ListItem>
            <ListItem modifiers={tappableRowModifiers} onPress={() => projectId && openReader(projectPageUrl(projectId))}>
              Open Project Page
            </ListItem>
            <ListItem modifiers={tappableRowModifiers} onPress={() => router.push("/connect")}>Add Project</ListItem>
          </FieldGroup.Section>

          <FieldGroup.Section title="Listening">
            <SettingsChoice
              label="Play albums on"
              icon="listen"
              value={isStreamingServiceId(service) ? service : DEFAULT_STREAMING_SERVICE}
              options={SERVICE_OPTIONS}
              onChange={(next) => {
                selectionHaptic();
                setService(next);
              }}
            />
            <FieldGroup.SectionFooter>
              <Text>Used for the Play button. Other services are one tap away in the … menu.</Text>
            </FieldGroup.SectionFooter>
          </FieldGroup.Section>

          <FieldGroup.Section title="Appearance">
            <SettingsChoice
              label="Theme"
              icon="sparkles"
              value={appearance}
              options={APPEARANCE_OPTIONS}
              onChange={(next) => {
                selectionHaptic();
                setAppearance(next);
              }}
            />
            <Switch label="Colours from album art" value={albumColors} onValueChange={setAlbumColors} />
          </FieldGroup.Section>

          <FieldGroup.Section title="About">
            <ListItem supportingText={version}>1001 Albums Companion</ListItem>
            <ListItem modifiers={tappableRowModifiers} onPress={() => openReader("https://github.com/bdjessup/1001-Albums-App/blob/store-info/store/privacy.md")}>Privacy Policy</ListItem>
            <ListItem modifiers={tappableRowModifiers} onPress={() => openReader(SITE_URL)}>About 1001 Albums Generator</ListItem>
            <FieldGroup.SectionFooter>
              <Text>
                1001 Albums Companion is an independent app, not affiliated with 1001 Albums Generator. Album data comes from its public
                API; ratings and reviews are saved on its website.
              </Text>
            </FieldGroup.SectionFooter>
          </FieldGroup.Section>

          <FieldGroup.Section>
            <ListItem modifiers={tappableRowModifiers} onPress={disconnect}>
              <Text textStyle={{ color: theme.colors.negative }}>Disconnect Project</Text>
            </ListItem>
          </FieldGroup.Section>
        </FieldGroup>
      </NativeHost>
    </>
  );
}
