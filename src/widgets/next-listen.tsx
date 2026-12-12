import { Column, Image, Row, Text } from "@expo/ui/jetpack-compose";
import { background, cornerRadius, fillMaxSize, paddingAll, size } from "@expo/ui/jetpack-compose/modifiers";
import { createWidget, type WidgetEnvironment } from "expo-widgets";
import { emptyWidget, type AlbumWidgetProps } from "../core/album-widget";

function NextListen(props: AlbumWidgetProps, environment: WidgetEnvironment) {
  "widget";
  const dark = environment.colorScheme === "dark";
  const ink = dark ? "#FCF7EF" : "#261F1B";
  const accent = dark ? "#FFA384" : "#A5371F";
  return (
    <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxSize(), background(dark ? "#27221F" : "#F8F3EA"), paddingAll(14)]}>
      {props.cover ? <Image source={{ uri: props.cover }} contentScale="crop" modifiers={[size(64, 64), cornerRadius(6)]} /> : null}
      <Column verticalArrangement={{ spacedBy: 2 }}>
        <Text color={accent} style={{ fontSize: 13, fontWeight: "bold" }} maxLines={1}>{props.heading}</Text>
        <Text color={ink} style={{ fontSize: 19, fontWeight: "bold" }} maxLines={2}>{props.title}</Text>
        <Text color={ink} maxLines={1}>{props.subtitle}</Text>
        {props.recent ? <Text color={accent} style={{ fontSize: 12 }} maxLines={1}>{props.recent}</Text> : null}
      </Column>
    </Row>
  );
}

export default createWidget("NextListen", NextListen, emptyWidget);
