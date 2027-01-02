import { Button, HStack, Image, Label, Menu, Section } from "@expo/ui/swift-ui";
import { accessibilityLabel, buttonBorderShape, buttonStyle, controlSize, frame, tint } from "@expo/ui/swift-ui/modifiers";
import { isLiquidGlassAvailable } from "expo-glass-effect";

import { openExternal, selectionHaptic, shareAlbum } from "@/data/actions";
import { useTheme } from "@/theme/theme-context";
import { NativeHost } from "./native-host";
import type { ListenActionsProps } from "./listen-actions.types";

/**
 * iOS: SwiftUI buttons. On iOS 26 the play button is prominent Liquid Glass
 * tinted with the album's colour and the overflow is a glass circle; earlier
 * versions get the bordered equivalents. The overflow is a native UIMenu.
 */
export function ListenActions({ album, primary, others, accent }: ListenActionsProps) {
  const theme = useTheme();
  const glass = isLiquidGlassAvailable();
  if (!primary) return null;
  return (
    <NativeHost matchContents={{ vertical: true }} style={{ width: "100%" }} seedColor={accent}>
      <HStack spacing={12}>
        <Button
          onPress={() => openExternal(primary.url)}
          modifiers={[
            buttonStyle(glass ? "glassProminent" : "borderedProminent"),
            controlSize("large"),
            tint(accent),
          ]}
        >
          {/* SwiftUI draws the button around its label, so the label has to be the wide part. 360 fills a phone row. */}
          <Label title={`Play on ${primary.name}`} systemImage="play.fill" modifiers={[frame({ maxWidth: 360 })]} />
        </Button>
        <Menu
          label={<Image systemName="ellipsis" size={17} modifiers={[frame({ width: 24, height: 24 })]} />}
          modifiers={[
            buttonStyle(glass ? "glass" : "bordered"),
            controlSize("large"),
            buttonBorderShape("circle"),
            // The album colour is darkened for white text on it, so as an icon it can vanish in dark mode.
            tint(theme.colors.text),
            accessibilityLabel("More"),
          ]}
        >
          {others.length > 0 ? (
            <Section title="Listen on">
              {others.map((link) => (
                <Button key={link.id} label={link.name} onPress={() => openExternal(link.url)} />
              ))}
            </Section>
          ) : null}
          <Button
            label="Share Album"
            systemImage="square.and.arrow.up"
            onPress={() => {
              selectionHaptic();
              void shareAlbum(album, primary.url);
            }}
          />
        </Menu>
      </HStack>
    </NativeHost>
  );
}
