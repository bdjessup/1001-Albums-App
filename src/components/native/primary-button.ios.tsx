import { Button, Text } from "@expo/ui/swift-ui";
import { buttonStyle, controlSize, frame } from "@expo/ui/swift-ui/modifiers";
import { isLiquidGlassAvailable } from "expo-glass-effect";

import { NativeHost } from "./native-host";
import type { PrimaryButtonProps } from "./primary-button.types";

/** iOS: a large, full-width SwiftUI button, prominent Liquid Glass on iOS 26. */
export function PrimaryButton({ label, onPress }: PrimaryButtonProps) {
  return (
    <NativeHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
      <Button
        onPress={onPress}
        modifiers={[buttonStyle(isLiquidGlassAvailable() ? "glassProminent" : "borderedProminent"), controlSize("large")]}
      >
        {/* SwiftUI draws the button around its label, so the label has to be the wide part. */}
        <Text modifiers={[frame({ maxWidth: 10_000 })]}>{label}</Text>
      </Button>
    </NativeHost>
  );
}
