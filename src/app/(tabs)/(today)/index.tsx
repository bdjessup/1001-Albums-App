import { router } from "expo-router";
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AlbumBody } from "@/components/album-body";
import { AlbumHero } from "@/components/album-hero";
import { Icon } from "@/components/icon";
import { HeaderActions } from "@/components/native/header-actions";
import { ScreenMessage } from "@/components/native/screen-message";
import { ErrorView, LoadingView } from "@/components/query-state";
import { ProjectMenu } from "@/components/native/project-menu";
import { AppText } from "@/components/text";
import { currentAlbumNumber } from "@/core/history";
import { computeStats, globalRatingFor, LIST_SIZE } from "@/core/stats";
import { shareAlbum, useOpenProjectPage } from "@/data/actions";
import { useAlbumColors } from "@/data/album-colors";
import { useAlbumStats, useNumberedHistory, useProject, usePullToRefresh } from "@/data/queries";
import { useHeaderInset } from "@/theme/layout";
import { useTheme } from "@/theme/theme-context";

const countFormat = new Intl.NumberFormat();

export default function TodayScreen() {
  const theme = useTheme();
  const headerInset = useHeaderInset();
  const { data: project, error, isPending, refetch } = useProject();
  const { refreshing, onRefresh } = usePullToRefresh(refetch);
  const history = useNumberedHistory();
  const { data: albumStats } = useAlbumStats();
  const openProjectPage = useOpenProjectPage();
  const album = project?.currentAlbum ?? null;
  const colors = useAlbumColors(album);

  const actions = (
    <>
      <ProjectMenu />
      <HeaderActions
        actions={[
          ...(album ? [{ id: "share", icon: "share" as const, label: "Share album", onPress: () => shareAlbum(album) }] : []),
          { id: "settings", icon: "settings", label: "Settings", onPress: () => router.push("/settings") },
        ]}
      />
    </>
  );

  if (isPending) {
    return (
      <>
        {actions}
        <LoadingView />
      </>
    );
  }

  if (!project) {
    return (
      <>
        {actions}
        <ErrorView error={error} onRetry={() => refetch()} />
      </>
    );
  }

  if (!album) {
    const stats = computeStats(project.history);
    const finished = stats.generated >= stats.total;
    return (
      <>
        {actions}
        <ScreenMessage
          icon="sparkles"
          title={finished ? "You've heard them all" : "No album right now"}
          description={
            finished
              ? `${countFormat.format(stats.generated)} albums, done. Your history and stats are all still here.`
              : "Your next album will show up here. Tap Refresh to check again."
          }
          action={finished ? undefined : { label: "Refresh", onPress: () => refetch() }}
        />
      </>
    );
  }

  const number = currentAlbumNumber(project);
  const total = Math.max(LIST_SIZE, number ?? 0);
  // Albums can repeat in a project; today's is the latest occurrence.
  const entry = history.findLast((e) => e.album.uuid === album.uuid);

  return (
    <>
      {actions}
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            progressViewOffset={headerInset}
            tintColor={theme.colors.textSecondary}
            colors={[theme.colors.accent]}
            progressBackgroundColor={theme.colors.surface}
          />
        }
      >
        <AlbumHero
          album={album}
          colors={colors}
          topInset={headerInset}
          eyebrow={number ? `Today · Album ${countFormat.format(number)} of ${countFormat.format(total)}` : "Today"}
        />
        <SafeAreaView edges={theme.isIOS ? ["left", "right", "bottom"] : ["left", "right"]} cornerAdaptation="horizontal" style={styles.body}>
          {project.paused ? (
            <View style={styles.pausedColumn}>
              <View style={[styles.paused, { backgroundColor: theme.colors.accentSoft }]}>
                <Pressable
                  onPress={openProjectPage}
                  accessibilityRole="link"
                  android_ripple={{ color: `${theme.colors.text}1F` }}
                  style={({ pressed }) => [styles.pausedContent, pressed && theme.isIOS && { backgroundColor: theme.colors.fill }]}
                >
                  <Icon name="paused" size={20} color={theme.colors.text} />
                  <AppText variant="subheadline" style={styles.pausedText}>
                    Your project is paused. New albums resume when you unpause it on 1001 Albums Generator.
                  </AppText>
                  <Icon name="external" size={14} color={theme.colors.textSecondary} weight="semibold" />
                </Pressable>
              </View>
            </View>
          ) : null}
          <AlbumBody
            album={album}
            entry={entry}
            colors={colors}
            globalRating={globalRatingFor(albumStats, album)}
            notes={project.currentAlbumNotes}
            isToday
          />
        </SafeAreaView>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  body: { paddingBottom: 32 },
  pausedColumn: {
    width: "100%",
    maxWidth: 760,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  paused: {
    borderRadius: 12,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  pausedContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
  },
  pausedText: {
    flex: 1,
  },
});
