import { Button } from "@expo/ui";

import { NativeHost } from "./native-host";
import type { PrimaryButtonProps } from "./primary-button.types";

/** Android: a full-width Material 3 filled button. */
export function PrimaryButton({ label, onPress }: PrimaryButtonProps) {
  return (
    <NativeHost matchContents={{ vertical: true }} style={{ width: "100%" }}>
      <Button label={label} variant="filled" onPress={onPress} style={{ width: "100%" }} />
    </NativeHost>
  );
}
