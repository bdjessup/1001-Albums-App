import { buttonStyle } from "@expo/ui/swift-ui/modifiers";

/** iOS: gives a tappable ListItem the system Form button look (tinted label, row highlight) instead of plain text. */
export const tappableRowModifiers = [buttonStyle("automatic")];
