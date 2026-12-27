// Draws brand/palette.svg from the code that sets the colors.
//   bun brand/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { BRAND, paletteFor } from "../src/theme/theme";

const WIDTH = 1200;
const MARGIN = 40;
const INNER = WIDTH - MARGIN * 2;
const MAX_PER_ROW = 9;
const ROW = 98;

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const text = (x, y, size, fill, value, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" fill="${escape(fill)}" ${extra}>${escape(value)}</text>`;

/** `rgba(8, 12, 24, 0.82)` as `#080c18 82%`, which fits under a swatch. */
function label(color) {
  const [, r, g, b, a] = color.match(/^rgba\((\d+), ?(\d+), ?(\d+), ?([\d.]+)\)$/) ?? [];
  if (!a) return color;
  const hex = [r, g, b].map((n) => Number(n).toString(16).padStart(2, "0")).join("");
  return `#${hex} ${Number((Number(a) * 100).toFixed(1))}%`;
}

/** Names and values from a palette object, in the order asked for. */
const pick = (colors, ...names) => names.map((name) => ({ name, color: colors[name] }));

function sheet() {
  const parts = [];
  let y = 24;
  return {
    heading(title, source) {
      if (parts.length) y += 20;
      parts.push(text(MARGIN, y + 34, 24, "#111", title, 'font-weight="700"'), text(MARGIN, y + 56, 13, "#555", source));
      y += 74;
    },
    /** Swatches on the background and in the ink they are used with. */
    panel(title, background, ink, swatches) {
      const rows = Math.ceil(swatches.length / MAX_PER_ROW);
      const perRow = Math.ceil(swatches.length / rows);
      const step = (INNER - 40) / Math.max(perRow, 5);
      const height = 44 + rows * ROW;
      parts.push(`<rect x="${MARGIN}" y="${y}" width="${INNER}" height="${height}" rx="16" fill="${background}" stroke="#000" stroke-opacity="0.12"/>`, text(MARGIN + 20, y + 29, 15, ink, title, 'font-weight="600"'));
      swatches.forEach(({ name, color }, i) => {
        const x = MARGIN + 20 + (i % perRow) * step;
        const top = y + 44 + Math.floor(i / perRow) * ROW;
        parts.push(`<rect x="${x}" y="${top}" width="${step - 12}" height="46" rx="10" fill="${escape(color)}" stroke="${ink}" stroke-opacity="0.18"/>`, text(x, top + 66, 12, ink, name), text(x, top + 82, 11, ink, label(color), 'fill-opacity="0.72"'));
      });
      y += height + 14;
    },
    svg() {
      const height = y + 10;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${height}" width="${WIDTH}" height="${height}" font-family="-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"><rect width="${WIDTH}" height="${height}" fill="#fff"/>\n${parts.join("\n")}\n</svg>\n`;
    },
  };
}

/** Looks up the custom properties that one `selector { ... }` block of a stylesheet sets. */
function cssTokens(file, selector) {
  const css = readFileSync(new URL(file, import.meta.url), "utf8");
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`No "${selector}" block in ${file}`);
  const tokens = Object.fromEntries([...css.slice(start, css.indexOf("}", start)).matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]));
  return (name) => {
    const color = tokens[name];
    if (!color) throw new Error(`--${name} is missing from ${selector} in ${file}`);
    return { name, color };
  };
}

export function renderPalette() {
  const page = sheet();
  const theme = "src/theme/theme.ts";
  const token = cssTokens("../marketing/src/styles.css", ":root");

  page.heading("Record and label, from the icon", `${theme} and marketing/src/styles.css`);
  page.panel("Brand", "#ffffff", "#000000", [{ name: "BRAND", color: BRAND }, ...["record", "groove"].map(token)]);

  page.heading("App", theme);
  for (const [os, name] of [["ios", "iPhone and iPad"], ["android", "Android"]]) {
    for (const scheme of ["light", "dark"]) {
      const colors = paletteFor(scheme, os);
      page.panel(`${name}, ${scheme}`, colors.background, colors.text, pick(colors, "background", "surface", "text", "textSecondary", "accent", "onAccent", "accentSoft", "star", "positive", "negative"));
    }
  }

  page.heading("Website", "marketing/src/styles.css");
  page.panel("Light", token("bg").color, token("ink").color, ["bg", "ink", "sub", "faint", "accent", "brand", "star"].map(token));
  return page.svg();
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL("palette.svg", import.meta.url), renderPalette());
}
