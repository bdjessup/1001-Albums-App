import type { ComponentProps } from "react";
import { Pressable, type ViewStyle } from "react-native";

type LinkPressableProps = Omit<ComponentProps<typeof Pressable>, "style"> & {
  style?: ViewStyle;
  pressedStyle?: ViewStyle;
};

// Expo Router's Slot merges plain style objects, so evaluate pressed styles here.
export function LinkPressable({ style, pressedStyle, ...props }: LinkPressableProps) {
  return <Pressable {...props} style={({ pressed }) => [style, pressed && pressedStyle]} />;
}
