// Page copy that structured data and llms.txt also use. Keep public/llms.txt in
// step when this changes. Every claim here matches the app as built: see the
// repo README and src/app in the app itself.

import { APP_STORE_LIVE } from "./site";

export const APP_NAME = "1001 Companion";
export const APP_FULL_NAME = "1001 Albums Companion";

export const TITLE = "1001 Companion: an iPhone companion for 1001 Albums Generator";

export const DESCRIPTION =
  "Today's album from your 1001 Albums Generator project, one tap from Spotify, Apple Music and more. Your full history, searchable, and stats on every album you've rated." +
  (APP_STORE_LIVE ? " On the App Store." : " Coming soon to iPhone and iPad.");

export const SERVICES = ["Spotify", "Apple Music", "YouTube Music", "Tidal", "Deezer", "Amazon Music", "Qobuz"] as const;

export const FEATURE_LIST = [
  "Today's album from your 1001 Albums Generator project, with its cover, year, genres and notes",
  "Play the album on Spotify, Apple Music, YouTube Music, Tidal, Deezer, Amazon Music or Qobuz",
  "Rate and review on the 1001 Albums Generator website, then see it in the app",
  "Search your history by album, artist, genre or year, and filter by rating",
  "Stats: progress through the list, your average against everyone's, rating streaks, favourite genres and decades",
  "Albums you rated far above or below everyone else",
  "Colours drawn from each album's cover",
  "Opens instantly and works offline from an on-device cache",
];

export type Faq = { q: string; a: string };

export const FAQS: Faq[] = [
  {
    q: "Is 1001 Companion made by 1001 Albums Generator?",
    a: "No. 1001 Companion is an independent app made by Proper Applications. It is not affiliated with or endorsed by 1001 Albums Generator. It reads your project from the generator's public API.",
  },
  APP_STORE_LIVE
    ? {
        q: "Where can I download 1001 Companion?",
        a: "1001 Companion is on the App Store for iPhone and iPad.",
      }
    : {
        q: "When can I download 1001 Companion?",
        a: "1001 Companion is coming soon to the App Store for iPhone and iPad. This page will link to the listing as soon as it is live.",
      },
  {
    q: "What do I need to get started?",
    a: "A project on 1001albumsgenerator.com. Open the app and type your project name (the last part of your project's address), or paste the link. There is no account to create in the app.",
  },
  {
    q: "Can I rate albums in the app?",
    a: "Ratings and reviews live on the 1001 Albums Generator website, and its API is read-only. Tap Rate on 1001 Albums and your project page opens inside the app. When you come back, the app refreshes and shows your rating.",
  },
  {
    q: "Which streaming services does it work with?",
    a: "Choose Spotify, Apple Music, YouTube Music, Tidal, Deezer, Amazon Music or Qobuz for the Play button. The others are one tap away in the More menu, whenever the album has a link for them.",
  },
  {
    q: "Why does a new album sometimes take a moment to appear?",
    a: "The generator's API asks apps to go easy, at roughly three requests a minute. 1001 Companion keeps a copy of your project on your device, opens instantly from it and only checks for changes when they are due. Pull down to refresh any time.",
  },
];
