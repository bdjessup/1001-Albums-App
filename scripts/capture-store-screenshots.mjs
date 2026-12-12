import { execFileSync, spawnSync } from "node:child_process";
import { mkdir, mkdtemp, rename, rm } from "node:fs/promises";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import sharp from "sharp";

const args = process.argv.slice(2);
const native = args[0] === "--simulator";
const [target, app, device, output] = native ? args.slice(1) : args;
const formats = {
  iphone: { density: "3", sizes: ["1260x2736", "1290x2796", "1320x2868"] },
  ipad: { density: "2", sizes: ["2048x2732", "2064x2752"] },
};
if (!target || !app || !formats[device] || !output) {
  throw new Error("Usage: bun scripts/capture-store-screenshots.mjs BOUND_AGENT_DEVICE|--simulator UDID 1001Companion.app iphone|ipad OUTPUT_DIR");
}
const format = formats[device];
const bundleId = execFileSync("plutil", ["-extract", "CFBundleIdentifier", "raw", path.join(app, "Info.plist")], { encoding: "utf8" }).trim();
const displayName = execFileSync("plutil", ["-extract", "CFBundleDisplayName", "raw", path.join(app, "Info.plist")], { encoding: "utf8" }).trim();
if (bundleId !== "com.proper.liner.capture") throw new Error("Build the fictional-data simulator app first.");

function devicePanel(executable) {
  const run = (...args) => execFileSync(executable, args, { stdio: "inherit" });
  return {
    start() {
      run("install", bundleId, path.resolve(app));
      run("open", bundleId, "--relaunch");
    },
    waitFor: (text) => run("wait", "text", text, "30000"),
    tap: (label) => run("find", "label", label, "click"),
    screenshot(frame) {
      run("wait", "stable", "800", "12000");
      run("screenshot", frame, "--normalize-status-bar", "--pixel-density", format.density);
    },
  };
}

function iosSimulator(udid) {
  const simctl = (...args) => execFileSync("xcrun", ["simctl", ...args], { encoding: "utf8" });
  const axe = process.env.AXE_BIN || "axe";
  const selectorArgs = ["--udid", udid, "--input-mode", "selected"];
  let clearStatus = false;

  async function element(label) {
    function find(node) {
      if (node.hidden) return;
      if (node.AXLabel === label && node.frame?.height > 0) return node;
      for (const child of node.children ?? []) {
        const match = find(child);
        if (match) return match;
      }
    }
    const deadline = Date.now() + 30000;
    let detail = "";
    do {
      // CoreSimulator can briefly have no frontmost accessibility tree on launch.
      const read = spawnSync(axe, ["describe-ui", ...selectorArgs], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024, timeout: 12000 });
      if (read.error && read.error.code !== "ETIMEDOUT") throw read.error;
      if (read.status === 0) {
        const app = JSON.parse(read.stdout).find((root) => root.AXLabel === displayName);
        const match = app && find(app);
        if (match) return match;
      }
      detail = read.stderr?.trim() || "";
      await delay(400);
    } while (Date.now() < deadline);
    throw new Error("Timed out waiting for " + label + (detail ? "\n" + detail : ""));
  }

  return {
    start() {
      simctl("bootstatus", udid, "-b");
      const overrides = simctl("status_bar", udid, "list");
      if (!overrides.split("\n").some((line) => /:\s*\S/.test(line))) {
        clearStatus = true;
        // iPad also shows the calendar date. Match the last day in the sample history.
        const captureTime = new Date(2026, 10, 13, 9, 41).toISOString();
        simctl("status_bar", udid, "override", "--time", captureTime, "--dataNetwork", "wifi", "--wifiMode", "active", "--wifiBars", "3", "--cellularMode", "active", "--cellularBars", "4", "--batteryState", "discharging", "--batteryLevel", "100");
      }
      simctl("install", udid, path.resolve(app));
      simctl("launch", "--terminate-running-process", udid, bundleId, "-AppleLanguages", "(en)", "-AppleLocale", "en_US");
    },
    waitFor: element,
    async tap(label) {
      // iPad's floating tab bar exposes two AX nodes for each tab at the same location.
      const { frame } = await element(label);
      execFileSync(axe, ["tap", "-x", String(frame.x + frame.width / 2), "-y", String(frame.y + frame.height / 2), ...selectorArgs], { stdio: "inherit" });
    },
    async screenshot(frame) {
      // The label appears before the native tab and menu finish animating.
      await delay(1000);
      simctl("io", udid, "screenshot", frame);
    },
    restore() {
      if (clearStatus) simctl("status_bar", udid, "clear");
    },
  };
}

const driver = native ? iosSimulator(target) : devicePanel(target);
const folder = path.resolve(output, device);
await mkdir(folder, { recursive: true });
const stage = await mkdtemp(path.join(folder, ".capture-"));
const ready = [];

async function capture(name, evidence) {
  await driver.waitFor(evidence);
  const frame = path.join(stage, name + "-raw.png");
  await driver.screenshot(frame);
  const image = sharp(frame);
  const { format: filetype, width, height } = await image.metadata();
  if (filetype !== "png" || !format.sizes.includes(width + "x" + height)) {
    throw new Error("Unexpected " + device + " frame: " + width + "x" + height);
  }
  // Keep the native pixels and strip alpha and device-specific metadata.
  const file = name + ".png";
  await image.removeAlpha().png({ compressionLevel: 9 }).toFile(path.join(stage, file));
  ready.push(file);
  console.log("Captured " + file + " at " + width + "x" + height);
}

try {
  driver.start();
  await capture("01-today", "Night Measure");
  await driver.tap("History");
  await capture("02-history", "November 2026");
  await driver.tap("Stats");
  await capture("03-stats", "Your average rating");
  await driver.tap("Today");
  await driver.waitFor("Night Measure");
  await driver.tap("Switch project, needle-club");
  await capture("04-projects", "Add Project");
  await driver.tap("sunday-sides");
  await driver.waitFor("The Blue Stair");
  await driver.tap("Switch project, sunday-sides");
  await driver.tap("needle-club");
  await driver.waitFor("Night Measure");
  for (const file of ready) await rename(path.join(stage, file), path.join(folder, file));
  console.log("Saved " + ready.length + " screenshots to " + folder);
} finally {
  driver.restore?.();
  await rm(stage, { recursive: true, force: true });
}
