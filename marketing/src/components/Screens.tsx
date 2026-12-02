import type { CSSProperties, ReactNode } from "react";

/*
 * Illustrations of the app's real screens (src/app in the app), drawn in HTML
 * so they stay sharp and follow light and dark mode. They use sample data, and
 * album covers are colour fields: no cover art is reproduced. Swap them for
 * real captures once App Store screenshots exist.
 */

type Sample = { name: string; artist: string; year: number; rating?: 1 | 2 | 3 | 4 | 5; n: number; from: string; to: string };

const TODAY: Sample = { name: "Kind of Blue", artist: "Miles Davis", year: 1959, n: 412, from: "#173a63", to: "#4f8fc9" };

const HISTORY: { month: string; items: Sample[] }[] = [
  {
    month: "November 2026",
    items: [
      { name: "Horses", artist: "Patti Smith", year: 1975, rating: 5, n: 411, from: "#2b2b2b", to: "#9a9a9a" },
      { name: "Rumours", artist: "Fleetwood Mac", year: 1977, rating: 4, n: 410, from: "#6b4a2e", to: "#d8b48a" },
      { name: "Unknown Pleasures", artist: "Joy Division", year: 1979, rating: 3, n: 409, from: "#0c0c0c", to: "#4a4a4a" },
      { name: "Blue", artist: "Joni Mitchell", year: 1971, rating: 5, n: 408, from: "#0f2b4a", to: "#2f6fa8" },
    ],
  },
  {
    month: "October 2026",
    items: [
      { name: "Pet Sounds", artist: "The Beach Boys", year: 1966, rating: 4, n: 407, from: "#2f6b3a", to: "#a6cf7a" },
      { name: "OK Computer", artist: "Radiohead", year: 1997, rating: 4, n: 406, from: "#5d7183", to: "#d5dde3" },
    ],
  },
];

function cover(s: Sample): CSSProperties {
  return { ["--from" as string]: s.from, ["--to" as string]: s.to };
}

function Stars({ rating }: { rating: number }) {
  return (
    <span className="oc-s-stars">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= rating ? "is-on" : undefined}>
          ★
        </span>
      ))}
    </span>
  );
}

function StatusBar() {
  return (
    <div className="oc-s-status">
      <span>9:41</span>
      <span className="oc-s-status__icons">
        <i className="oc-s-signal" />
        <i className="oc-s-battery" />
      </span>
    </div>
  );
}

function TabBar({ active }: { active: "today" | "history" | "stats" }) {
  const tabs = [
    { id: "today", label: "Today" },
    { id: "history", label: "History" },
    { id: "stats", label: "Stats" },
  ] as const;
  return (
    <div className="oc-s-tabs">
      {tabs.map((t) => (
        <span key={t.id} className={`oc-s-tab oc-s-tab--${t.id}${t.id === active ? " is-active" : ""}`}>
          <i />
          {t.label}
        </span>
      ))}
    </div>
  );
}

function TodayScreen() {
  return (
    <div className="oc-s oc-s--today" style={cover(TODAY)}>
      <div className="oc-s-wash" />
      <StatusBar />
      <div className="oc-s-toolbar">
        <span className="oc-s-glassbtn">
          <i className="oc-s-ico oc-s-ico--share" />
        </span>
        <span className="oc-s-glassbtn">
          <i className="oc-s-ico oc-s-ico--gear" />
        </span>
      </div>
      <div className="oc-s-hero">
        <p className="oc-s-eyebrow">Today · Album {TODAY.n} of 1,001</p>
        <div className="oc-s-cover oc-s-cover--lg" />
        <p className="oc-s-title">{TODAY.name}</p>
        <p className="oc-s-artist">{TODAY.artist}</p>
        <p className="oc-s-meta">{TODAY.year}</p>
        <p className="oc-s-chips">
          <span>Jazz</span>
          <span>Modal Jazz</span>
        </p>
      </div>
      <div className="oc-s-listen">
        <span className="oc-s-play">▶&#xFE0E;&nbsp; Play on Spotify</span>
        <span className="oc-s-more">•••</span>
      </div>
      <div className="oc-s-group">
        <p className="oc-s-grouptitle">Your rating</p>
        <div className="oc-s-card">
          <span className="oc-s-row oc-s-row--accent">Rate on 1001 Albums ↗</span>
        </div>
      </div>
      <TabBar active="today" />
    </div>
  );
}

function HistoryScreen() {
  return (
    <div className="oc-s oc-s--list">
      <StatusBar />
      <p className="oc-s-large">History</p>
      <div className="oc-s-search">Albums, artists, genres, years</div>
      {HISTORY.map((m) => (
        <div key={m.month}>
          <p className="oc-s-section">{m.month}</p>
          <div className="oc-s-card oc-s-card--rows">
            {m.items.map((s) => (
              <div className="oc-s-hrow" key={s.n}>
                <span className="oc-s-cover oc-s-cover--sm" style={cover(s)} />
                <span className="oc-s-hrow__text">
                  <b>{s.name}</b>
                  <span>
                    {s.artist} · {s.year}
                  </span>
                  {s.rating ? <Stars rating={s.rating} /> : null}
                </span>
                <span className="oc-s-hrow__n">{s.n}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
      <TabBar active="history" />
    </div>
  );
}

function StatsScreen() {
  const done = 412;
  const pct = Math.floor((done / 1001) * 100);
  const bars = [
    { stars: 5, count: 61 },
    { stars: 4, count: 132 },
    { stars: 3, count: 118 },
    { stars: 2, count: 64 },
    { stars: 1, count: 27 },
  ];
  const max = Math.max(...bars.map((b) => b.count));
  return (
    <div className="oc-s oc-s--list">
      <StatusBar />
      <p className="oc-s-large">Stats</p>
      <div className="oc-s-card oc-s-progress">
        <span className="oc-s-ring" style={{ ["--p" as string]: `${pct}` }}>
          <span>{pct}%</span>
        </span>
        <span>
          <b>{done} of 1,001</b>
          <span>{1001 - done} albums to go</span>
          <small>Started March 2, 2025</small>
        </span>
      </div>
      <div className="oc-s-tiles">
        <span className="oc-s-tile">
          <b>3.4</b>Your average rating
        </span>
        <span className="oc-s-tile">
          <b>3.2</b>Everyone, same albums
        </span>
      </div>
      <div className="oc-s-tiles oc-s-tiles--3">
        <span className="oc-s-tile">
          <b>38</b>Longest rating streak
        </span>
        <span className="oc-s-tile">
          <b>57</b>Reviews written
        </span>
        <span className="oc-s-tile">
          <b>10</b>Didn&apos;t listen
        </span>
      </div>
      <p className="oc-s-section">Ratings</p>
      <div className="oc-s-card oc-s-bars">
        {bars.map((b) => (
          <span key={b.stars} className="oc-s-bar">
            <i>{b.stars}★</i>
            <span>
              <span style={{ width: `${(b.count / max) * 100}%` }} />
            </span>
            <i>{b.count}</i>
          </span>
        ))}
      </div>
      <TabBar active="stats" />
    </div>
  );
}

const SCREENS = { today: TodayScreen, history: HistoryScreen, stats: StatsScreen } as const;

export type ScreenName = keyof typeof SCREENS;

/** A phone frame, drawn in CSS so no device art is borrowed, around one screen. */
export function Phone({ screen, label, className = "" }: { screen: ScreenName; label: string; className?: string }): ReactNode {
  const Screen = SCREENS[screen];
  return (
    <div className={`oc-phone ${className}`} role="img" aria-label={label}>
      <div className="oc-phone__glass" aria-hidden="true">
        <span className="oc-phone__island" />
        <Screen />
      </div>
    </div>
  );
}
