import { HStack, Image, Spacer, Text, VStack } from "@expo/ui/swift-ui";
import { clipShape, containerBackground, font, foregroundStyle, frame, lineLimit, resizable, widgetAccentedRenderingMode, widgetURL } from "@expo/ui/swift-ui/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";
import { emptyWidget, type AlbumWidgetProps } from "../core/album-widget";

function NextListen(props: AlbumWidgetProps, environment: WidgetEnvironment) {
  "widget";
  const wide = environment.widgetFamily === "systemMedium";
  const ink = environment.colorScheme === "dark" ? "#FCF7EF" : "#261F1B";
  const paper = environment.colorScheme === "dark" ? "#27221F" : "#F8F3EA";
  const accent = environment.colorScheme === "dark" ? "#FFA384" : "#A5371F";
  return (
    <HStack spacing={14} modifiers={[containerBackground(paper, "widget"), widgetURL("liner:///")]}>
      {wide && props.cover ? (
        <Image uiImage={props.cover} modifiers={[resizable(), frame({ width: 104, height: 104 }), clipShape("roundedRectangle", 6), widgetAccentedRenderingMode("fullColor")]} />
      ) : null}
      <VStack alignment="leading" spacing={4} modifiers={[frame({ maxWidth: Infinity, maxHeight: Infinity, alignment: "topLeading" })]}>
        <Text modifiers={[font({ textStyle: "caption", weight: "bold" }), foregroundStyle(accent), lineLimit(1)]}>{props.heading}</Text>
        <Spacer />
        <Text modifiers={[font({ textStyle: "headline", weight: "bold" }), foregroundStyle(ink), lineLimit(3)]}>{props.title}</Text>
        <Text modifiers={[font({ textStyle: "subheadline" }), foregroundStyle(ink), lineLimit(2)]}>{props.subtitle}</Text>
        {wide && props.recent ? <Text modifiers={[font({ textStyle: "caption2" }), foregroundStyle(accent), lineLimit(1)]}>{props.recent}</Text> : null}
      </VStack>
    </HStack>
  );
}

export default createWidget("NextListen", NextListen, emptyWidget);
