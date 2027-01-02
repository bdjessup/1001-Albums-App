import { useAtomValue, useSetAtom } from "jotai";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from "react-native";

import { isApiError, parseProjectInput, SITE_URL } from "@/core/client";
import { openReader } from "@/data/actions";
import { projectIdsAtom, selectProjectAtom } from "@/data/atoms";
import { fetchProject } from "@/data/queries";
import { useTheme } from "@/theme/theme-context";
import { PrimaryButton } from "./native/primary-button";
import { AppText } from "./text";

function errorMessage(error: unknown, projectId: string): string {
  if (isApiError(error)) {
    switch (error.kind) {
      // The API answers 404 (errorCode "project-not-found") for unknown names.
      case "not-found":
        return `Couldn't find a project called “${projectId}”. Check the spelling against your project's web address.`;
      case "invalid-response":
        return "1001 Albums Generator sent something unexpected. Try again shortly.";
      case "rate-limited":
        return "1001 Albums Generator is busy. Wait a minute and try again.";
      case "network":
        return "You're offline. Connect to the internet and try again.";
      default:
        return "1001 Albums Generator didn't respond. Try again shortly.";
    }
  }
  return "Something went wrong. Try again.";
}

/**
 * Asks for the 1001 Albums Generator project name (or a pasted project link),
 * checks it against the API, and stores it. The fetched project seeds the
 * query cache, so the next screen renders immediately.
 */
export function ConnectForm({ initialValue = "", onConnected }: { initialValue?: string; onConnected?: () => void }) {
  const theme = useTheme();
  const projects = useAtomValue(projectIdsAtom);
  const select = useSetAtom(selectProjectAtom);
  const pending = useRef(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const [text, setText] = useState(initialValue);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (pending.current) return;
    const projectId = parseProjectInput(text);
    if (!projectId) {
      setError("Enter your project name, or paste your project's link.");
      return;
    }
    pending.current = true;
    setChecking(true);
    setError(null);
    try {
      if (!projects.some((id) => id.toLowerCase() === projectId.toLowerCase())) await fetchProject(projectId);
      if (!mounted.current) return;
      select(projectId);
      onConnected?.();
    } catch (caught) {
      if (mounted.current) setError(errorMessage(caught, projectId));
    } finally {
      pending.current = false;
      if (mounted.current) setChecking(false);
    }
  };

  return (
    <View style={styles.form}>
      <TextInput
        value={text}
        onChangeText={(next) => {
          setText(next);
          if (error) setError(null);
        }}
        onSubmitEditing={submit}
        placeholder="Project name or link"
        placeholderTextColor={theme.colors.textTertiary}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        keyboardType={theme.isIOS ? "url" : "default"}
        returnKeyType="go"
        editable={!checking}
        accessibilityLabel="1001 Albums Generator project name or link"
        cursorColor={theme.colors.accent}
        selectionColor={theme.colors.accent}
        style={[
          styles.input,
          theme.type.body,
          { color: theme.colors.text },
          theme.isIOS
            ? { backgroundColor: theme.colors.surface, borderRadius: 12, borderCurve: "continuous" }
            : {
                // M3 outlined text field.
                borderRadius: 4,
                borderWidth: error ? 2 : 1,
                borderColor: error ? theme.colors.negative : theme.colors.textTertiary,
              },
        ]}
      />
      <AppText variant="footnote" tone="secondary" color={error ? theme.colors.negative : undefined} style={styles.help}>
        {error ?? "Use the name at the end of your project address, or paste a project or public summary link."}
      </AppText>

      <View style={styles.button}>
        {checking ? (
          <ActivityIndicator color={theme.colors.accent} />
        ) : (
          <PrimaryButton label="Continue" onPress={submit} />
        )}
      </View>

      <Pressable
        onPress={() => openReader(SITE_URL)}
        accessibilityRole="link"
        android_ripple={{ color: theme.colors.fill }}
        style={({ pressed }) => [styles.link, pressed && theme.isIOS && styles.linkPressed]}
      >
        <AppText variant="footnote" tone="accent" align="center">
          New to 1001 Albums Generator? Start a project
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 12,
  },
  input: {
    minHeight: 52,
    paddingHorizontal: 16,
  },
  help: {
    paddingHorizontal: 4,
  },
  button: {
    minHeight: 52,
    justifyContent: "center",
    marginVertical: 8,
  },
  link: {
    minHeight: 48,
    justifyContent: "center",
  },
  linkPressed: {
    opacity: 0.5,
  },
});
