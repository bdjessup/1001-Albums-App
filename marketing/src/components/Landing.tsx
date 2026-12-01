import { useEffect, useState } from "react";

import { FAQS, SERVICES } from "@/lib/content";
import { APP_STORE_LIVE, APP_STORE_URL, CONTACT_EMAIL, GENERATOR_URL, PRIVACY_URL, STUDIO_URL, SUPPORT_URL } from "@/lib/site";
import { Brand, Record } from "./Brand";
import { Phone } from "./Screens";

/** Download call to action: "Coming soon" until APP_STORE_LIVE, then Apple's badge. */
export function StoreCta({ size = "lg" }: { size?: "lg" | "sm" }) {
  if (APP_STORE_LIVE) {
    return (
      <a className="oc-badge" href={APP_STORE_URL} target="_blank" rel="noreferrer">
        <img
          src="/badges/app-store-badge.svg"
          alt="Download on the App Store"
          width={size === "lg" ? 156 : 120}
          height={size === "lg" ? 52 : 40}
        />
      </a>
    );
  }
  return (
    <p className={`oc-soon oc-soon--${size}`}>
      <span className="oc-soon__dot" aria-hidden="true" />
      Coming soon to the App Store
    </p>
  );
}

const NAV = [
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#privacy", label: "Privacy" },
  { href: "#faq", label: "FAQ" },
];

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={`oc-nav${scrolled ? " is-scrolled" : ""}`}>
      <nav className="oc-nav__inner" aria-label="Main">
        <a href="#top" aria-label="1001 Companion home">
          <Brand />
        </a>
        <div className="oc-nav__links">
          {NAV.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </div>
        {APP_STORE_LIVE ? (
          <a className="oc-btn oc-btn--sm" href={APP_STORE_URL} target="_blank" rel="noreferrer">
            Download
          </a>
        ) : (
          <span className="oc-pill">Coming soon</span>
        )}
      </nav>
    </header>
  );
}

export function Hero() {
  return (
    <section className="oc-hero" id="top" aria-labelledby="hero-title">
      <div className="oc-wrap oc-hero__grid">
        <div className="oc-hero__copy">
          <p className="oc-kicker">For your 1001 Albums Generator project</p>
          <h1 className="oc-hero__h" id="hero-title">
            Today&apos;s album, <em>one tap away.</em>
          </h1>
          <p className="oc-hero__sub">
            1001 Companion opens straight to today&apos;s album, ready to play on the service you use.
            Every album you&apos;ve been given, every rating and every review, is there when you want to look back.
          </p>
          <div className="oc-hero__cta">
            <StoreCta />
            <a className="oc-link" href="#how">
              See how it works <span aria-hidden="true">→</span>
            </a>
          </div>
          <ul className="oc-hero__facts" aria-label="At a glance">
            <li>No sign-up</li>
            <li>No ads</li>
            <li>No tracking</li>
          </ul>
        </div>
        <div className="oc-hero__stage">
          <Record className="oc-hero__record" />
          <Phone
            screen="today"
            className="oc-hero__phone"
            label="Illustration of the Today screen: album 412 of 1,001, Kind of Blue by Miles Davis from 1959, tagged Jazz and Modal Jazz, with a Play on Spotify button and a Rate on 1001 Albums link."
          />
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  {
    n: "1",
    title: "Connect your project",
    body: "Type your project name, the last part of your 1001albumsgenerator.com address, or paste the link. That's all the app needs.",
  },
  {
    n: "2",
    title: "Press play",
    body: "Today's album opens with its cover, year, genres and notes. One tap plays it on your streaming service.",
  },
  {
    n: "3",
    title: "Rate it on the site",
    body: "Rate on 1001 Albums opens your project page right inside the app. Come back and your rating is already there.",
  },
];

export function HowItWorks() {
  return (
    <section className="oc-section" id="how" aria-labelledby="how-title">
      <div className="oc-wrap">
        <div className="oc-head" data-reveal="">
          <p className="oc-eyebrow">How it works</p>
          <h2 className="oc-h2" id="how-title">
            One album a day, <em>without the friction.</em>
          </h2>
          <p className="oc-lede">
            1001 Albums Generator hands you a new album every day. 1001 Companion makes the daily part quick, so
            more of your time goes to listening.
          </p>
        </div>
        <ol className="oc-steps">
          {STEPS.map((s) => (
            <li key={s.n} className="oc-step" data-reveal="">
              <span className="oc-step__n" aria-hidden="true">
                {s.n}
              </span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Services() {
  return (
    <section className="oc-section oc-services" aria-labelledby="services-title">
      <div className="oc-wrap" data-reveal="">
        <h2 className="oc-services__h" id="services-title">
          Plays where you listen
        </h2>
        <ul className="oc-services__list">
          {SERVICES.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className="oc-fine">
          Pick one for the Play button. The rest are a tap away in the More menu whenever the album has a link for
          them.
        </p>
      </div>
    </section>
  );
}

const FEATURES = [
  {
    icon: "search",
    title: "Your whole history",
    body: "Every album you've been given, grouped by month. Search by album, artist, genre or year, and filter by rating.",
  },
  {
    icon: "chart",
    title: "Stats worth a look",
    body: "How far through the list you are, your average against everyone's, your longest rating streak, genres and decades.",
  },
  {
    icon: "versus",
    title: "Your hottest takes",
    body: "The albums you loved more than most, and the ones everyone else liked better than you did.",
  },
  {
    icon: "palette",
    title: "Coloured by the cover",
    body: "Each album page takes its colours from the cover art, so every day looks a little different. Switch it off if you prefer.",
  },
  {
    icon: "bolt",
    title: "Opens instantly, even offline",
    body: "Your project is kept on your device, so the app opens straight away and only checks for changes when they're due.",
  },
  {
    icon: "native",
    title: "Made for iPhone",
    body: "Native tabs, search, menus and settings, with Liquid Glass on iOS 26, light and dark mode, and iPad support.",
  },
] as const;

function FeatureIcon({ name }: { name: (typeof FEATURES)[number]["icon"] }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (name) {
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="6" />
          <path d="M20 20l-4.5-4.5" />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <path d="M5 20V10M12 20V4M19 20v-7" />
        </svg>
      );
    case "versus":
      return (
        <svg {...common}>
          <path d="M7 4v16M7 4l-3 3M7 4l3 3" />
          <path d="M17 20V4M17 20l-3-3M17 20l3-3" />
        </svg>
      );
    case "palette":
      return (
        <svg {...common}>
          <path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2s-1-1.5-1-2.5S14 15 15 15h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z" />
          <circle cx="7.5" cy="11" r="1" fill="currentColor" />
          <circle cx="10" cy="7" r="1" fill="currentColor" />
          <circle cx="15" cy="7.5" r="1" fill="currentColor" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          <path d="M13 3L5 14h6l-1 7 8-11h-6z" />
        </svg>
      );
    case "native":
      return (
        <svg {...common}>
          <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
          <path d="M10.5 18.5h3" />
        </svg>
      );
  }
}

export function Features() {
  return (
    <section className="oc-section" id="features" aria-labelledby="features-title">
      <div className="oc-wrap">
        <div className="oc-head" data-reveal="">
          <p className="oc-eyebrow">Features</p>
          <h2 className="oc-h2" id="features-title">
            Look back on <em>every album.</em>
          </h2>
          <p className="oc-lede">
            Hundreds of albums in, the list becomes a record of your taste. 1001 Companion helps you read it.
          </p>
        </div>
        <div className="oc-gallery" data-reveal="">
          <figure>
            <Phone
              screen="history"
              label="Illustration of the History screen: a search field for albums, artists, genres and years, and albums grouped by month, each with its artist and year, your star rating and its number in the list."
            />
            <figcaption>
              <strong>History.</strong> Every album, rating and review, searchable.
            </figcaption>
          </figure>
          <figure>
            <Phone
              screen="stats"
              label="Illustration of the Stats screen: a progress ring at 41 percent, 412 of 1,001 albums, tiles for your average rating against everyone's, rating streak, reviews written and albums not listened to, and a bar chart of ratings from five stars to one."
            />
            <figcaption>
              <strong>Stats.</strong> Your listening, in numbers.
            </figcaption>
          </figure>
        </div>
        <p className="oc-fine oc-gallery__note">Illustrations with sample data. Album covers are shown as colour fields.</p>
        <div className="oc-features">
          {FEATURES.map((f) => (
            <article className="oc-tile" key={f.title} data-reveal="">
              <span className="oc-tile__icon">
                <FeatureIcon name={f.icon} />
              </span>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const PRIVACY_POINTS = [
  {
    title: "No sign-up",
    body: "The app only needs your public project name. There's no account to create and no password to hand over.",
  },
  {
    title: "Kept on your device",
    body: "Your settings and the copy of your project live on your iPhone. Proper Applications runs no server that holds them.",
  },
  {
    title: "One source",
    body: "The app talks to 1001 Albums Generator's public API for your project, and loads album art from the links it provides.",
  },
  { title: "No ads or tracking", body: "No advertising, no analytics SDKs and no tracking across apps or websites." },
];

export function Privacy() {
  return (
    <section className="oc-section oc-privacy" id="privacy" aria-labelledby="privacy-title">
      <div className="oc-wrap oc-privacy__inner" data-reveal="">
        <div className="oc-privacy__mark" aria-hidden="true">
          <Record />
        </div>
        <div>
          <p className="oc-eyebrow">Privacy</p>
          <h2 className="oc-h2" id="privacy-title">
            Just you and <em>the music.</em>
          </h2>
          <ul className="oc-privacy__list">
            {PRIVACY_POINTS.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ul>
          <p className="oc-fine">
            Ratings and reviews are saved on 1001 Albums Generator&apos;s website, under its own policies. Questions?
            Read the <a href={PRIVACY_URL}>Proper Applications privacy policies</a> or email{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="oc-section" id="faq" aria-labelledby="faq-title">
      <div className="oc-wrap oc-faq">
        <div className="oc-head" data-reveal="">
          <p className="oc-eyebrow">FAQ</p>
          <h2 className="oc-h2" id="faq-title">
            Questions, <em>answered.</em>
          </h2>
        </div>
        <div className="oc-faq__list">
          {FAQS.map((f) => (
            <details key={f.q} className="oc-qa">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="oc-final" aria-labelledby="final-title">
      <div className="oc-wrap oc-final__inner" data-reveal="">
        <img src="/icon-192.webp" alt="" width={96} height={96} className="oc-final__icon" />
        <h2 className="oc-h2" id="final-title">
          1,001 albums. <em>One a day.</em>
        </h2>
        <p className="oc-lede">
          {APP_STORE_LIVE
            ? "1001 Companion is on the App Store for iPhone and iPad."
            : "1001 Companion is coming soon for iPhone and iPad."}
        </p>
        <StoreCta />
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="oc-foot">
      <div className="oc-wrap">
        <div className="oc-foot__top">
          <div>
            <Brand />
            <p className="oc-foot__by">
              Made by <a href={STUDIO_URL}>Proper Applications</a>.
            </p>
          </div>
          <nav className="oc-foot__links" aria-label="Footer">
            <a href={PRIVACY_URL}>Privacy</a>
            <a href={SUPPORT_URL}>Support</a>
            <a href={GENERATOR_URL}>1001 Albums Generator</a>
            <a href={STUDIO_URL}>More apps</a>
          </nav>
        </div>
        <p className="oc-foot__note">
          1001 Companion is an independent app. It is not affiliated with, endorsed by or sponsored by 1001 Albums
          Generator. Album information comes from 1001 Albums Generator&apos;s public API. Spotify, Apple Music,
          YouTube Music, Tidal, Deezer, Amazon Music and Qobuz are trademarks of their respective owners. Apple,
          iPhone and iPad are trademarks of Apple Inc.
        </p>
        <p className="oc-foot__copy">© {new Date().getFullYear()} Proper Applications Studio LLC</p>
      </div>
    </footer>
  );
}
