import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { createMemoryHistory } from "@tanstack/react-router";

import { getRouter } from "../src/router";
import { APP_STORE_ID, APP_STORE_LIVE, SITE_URL } from "../src/lib/site";

const robots = readFileSync(new URL("../public/robots.txt", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const llms = readFileSync(new URL("../public/llms.txt", import.meta.url), "utf8");

/** The rules robots.txt gives one user agent, from its own group. */
function rulesFor(agent: string) {
  const groups = robots.split(/\n\s*\n/);
  const group = groups.find((g) => g.split("\n").some((l) => l.trim() === `User-agent: ${agent}`));
  return group?.split("\n").filter((l) => /^(Allow|Disallow):/.test(l.trim())) ?? [];
}

async function home() {
  const router = getRouter();
  router.update({ history: createMemoryHistory({ initialEntries: ["/"] }) });
  await router.load();
  return router.state.matches;
}

test("the home page declares one canonical URL", async () => {
  const links = (await home()).flatMap((m) => m.links ?? []);
  expect(links.filter((l) => l?.rel === "canonical").map((l) => l?.href)).toEqual([`${SITE_URL}/`]);
});

test("no Smart App Banner before launch", async () => {
  const meta = (await home()).flatMap((m) => m.meta ?? []);
  const banner = meta.some((m) => m && "name" in m && m.name === "apple-itunes-app");
  expect(banner).toBe(APP_STORE_LIVE && APP_STORE_ID !== "");
});

test("launch needs an App Store id", () => {
  if (APP_STORE_LIVE) expect(APP_STORE_ID).toMatch(/^\d+$/);
});

test("structured data names the app and says it is independent", async () => {
  const meta = (await home()).flatMap((m) => m.meta ?? []);
  const ld = meta.find((m) => m && "script:ld+json" in m) as { "script:ld+json": { "@graph": { "@type": string; name?: string; description?: string }[] } };
  const app = ld["script:ld+json"]["@graph"].find((n) => n["@type"] === "MobileApplication");
  expect(app?.name).toBe("1001 Companion");
  expect(app?.description).toContain("independent");
});

test.each(["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Applebot"])(
  "robots.txt lets the %s search bot in",
  (agent) => expect(rulesFor(agent)).toEqual(["Allow: /"]),
);

test.each(["GPTBot", "ClaudeBot", "Google-Extended", "Applebot-Extended", "CCBot", "meta-externalagent"])(
  "robots.txt keeps the %s training bot out",
  (agent) => expect(rulesFor(agent)).toEqual(["Disallow: /"]),
);

test("robots.txt, sitemap and llms.txt all point at this host", () => {
  expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  expect(sitemap).toContain(`<loc>${SITE_URL}/</loc>`);
  expect(llms).toContain(`${SITE_URL}/`);
  for (const text of [robots, sitemap, llms]) expect(text).not.toContain("pressure");
});
