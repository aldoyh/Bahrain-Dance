import { mkdir, readdir, rename } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(scriptDir, "..", "..");
const outputDirInput = process.env.RECORDING_OUTPUT_DIR ?? "docs/media";
const outputDir = path.isAbsolute(outputDirInput)
  ? outputDirInput
  : path.resolve(workspaceRoot, outputDirInput);
const outputFileName = process.env.RECORDING_OUTPUT_FILE ?? "bahrain-dance-demo.webm";
const recordingUrl = process.env.RECORDING_URL ?? "http://127.0.0.1:4173/";
const durationMs = Number(process.env.RECORDING_DURATION_MS ?? 15000);
const viewport = { width: 1280, height: 720 };
const captureDir = path.resolve(workspaceRoot, ".tmp/recordings");

if (!Number.isFinite(durationMs) || durationMs <= 0) {
  throw new Error(`Invalid RECORDING_DURATION_MS value: ${process.env.RECORDING_DURATION_MS}`);
}

await mkdir(captureDir, { recursive: true });
await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport,
  recordVideo: {
    dir: captureDir,
    size: viewport,
  },
});

try {
  const page = await context.newPage();
  await page.goto(recordingUrl, { waitUntil: "networkidle" });
  await page.waitForTimeout(durationMs);
  await page.close();
} finally {
  await context.close();
  await browser.close();
}

const recordingFiles = (await readdir(captureDir))
  .filter((file) => file.endsWith(".webm"))
  .sort();

if (recordingFiles.length === 0) {
  throw new Error("No recorded video was created.");
}

const sourcePath = path.join(captureDir, recordingFiles[recordingFiles.length - 1]);
const destinationPath = path.join(outputDir, outputFileName);

await rename(sourcePath, destinationPath);
console.log(`Saved animation recording to ${destinationPath}`);
