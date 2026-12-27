# 1001 Albums Companion brand

What the brand should feel like, what to use where, and which art is current. Colors, sizes and wording live in the code. If this page and the code disagree, the code wins.

![Eight App Store screenshots: Today, History, Stats and Projects on iPhone and iPad](../store/screenshots/overview.png)

## Feel

A record on the turntable and nothing else on the table. Today's album gets the room.

- **The cover sets the mood.** Its colors spill into the screen behind it. Everything else is plain and system-native.
- **Black vinyl, orange label.** That pair is the brand. It belongs in the icon, the launch screen and the website, not all over the app.
- **A listening habit, not a leaderboard.** Streaks and stats are there to enjoy, never to nag.

## Name and voice

- "1001 Albums Companion" in full, or "1001 Companion" where space is short. Never "1001 Albums Generator", which is the website it works with.
- Say it is an independent companion wherever the generator is named.
- Talk like a friend with good taste: relaxed, curious, no snobbery about any album.

## Icon

<img src="../assets/images/icon.png" width="160" alt="The icon: a black record with an orange label on orange">

- One record, seen flat from above. No tonearm, sleeve, number or note.
- `bun run icons` draws every version from [`generate-icons.mjs`](../scripts/generate-icons.mjs), so change the drawing there and never edit a PNG.

## Color

![Every palette: the brand, the app on each platform and the website](palette.svg)

- **Orange** marks what is active or the main action.
- **Star gold** is only for ratings.
- **On an album's own page, the cover's color takes over** from the orange. Check that text stays readable on pale and very dark covers.
- **Green and red** show a rating above or below the average. They are never a verdict on someone's taste. Red also marks an error.

## Type

- **The app uses the system font** everywhere, at the system's own text styles.
- **The website** uses Geist, with a phrase of Instrument Serif italic in headlines. Both are licensed under the SIL Open Font License.
- Sizes are in [`theme.ts`](../src/theme/theme.ts) and [`styles.css`](../marketing/src/styles.css).

## Store art

| Where it shows | What it is for |
| --- | --- |
| Product page header | The record and the promise: one album a day. |
| Search results | Says "today's album and your listening log" to someone who has never heard of it. It replaces the screenshots there, so Today must be readable. |
| Screenshots | Today first, then history, stats and following more than one project. |
| iPhone Duo screenshots | The open display shows the cover beside its details. |

- **Use only the made-up covers in [`store/capture/art`](../store/capture).** Real album covers belong to their labels and never go in store art.
- Every screen is a real capture. How to capture is in the [capture README](../store/capture/README.md).
- Leave out prices, music service logos and artist names.

## Refresh this page

`bun brand/build.mjs` redraws the palette from the code, and a test fails if it is out of date.
