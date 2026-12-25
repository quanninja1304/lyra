import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const sceneId = process.argv[2];
if (!sceneId) {
  console.error("Usage: npm run render:scene -- Scene04");
  process.exit(1);
}

const outDir = path.resolve(process.cwd(), "out/scenes");
fs.mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({
  entryPoint: path.resolve(process.cwd(), "src/index.ts"),
  webpackOverride: (config) => config,
});

const composition = await selectComposition({
  serveUrl,
  id: sceneId,
});

const outputLocation = path.join(outDir, `${sceneId}.mp4`);
console.log(`Rendering ${sceneId} (${composition.durationInFrames} frames) -> ${outputLocation}`);

await renderMedia({
  composition,
  serveUrl,
  codec: "h264",
  outputLocation,
});

console.log(`Done: ${outputLocation}`);

