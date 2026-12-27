import { expect, test } from "vitest";
import { renderPalette } from "../../brand/build.mjs";

test("the brand guide shows the colors the code uses (run `bun brand/build.mjs` to refresh it)", async () => {
  await expect(renderPalette()).toMatchFileSnapshot("../../brand/palette.svg");
});
