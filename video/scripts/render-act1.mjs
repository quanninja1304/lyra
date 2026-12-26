import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const outDir = path.resolve(process.cwd(), "out/act1");
fs.mkdirSync(outDir, { recursive: true });

const JOBS = [
  { id: "Act1-01-NotiStorm", file: "Act1_01_NotiStorm.mp4", codec: "h264" },
  {
    id: "Act1-02-LaptopOverlay-Green",
    file: "Act1_02_LaptopOverlay_Green.mp4",
    codec: "h264",
  },
  {
    id: "Act1-02-LaptopOverlay-Alpha",
    file: "Act1_02_LaptopOverlay_Alpha.webm",
    codec: "vp9",
    pixelFormat: "yuva420p",
    imageFormat: "png",
  },
  {
    id: "Act1-03-RedLinesToRec-Green",
    file: "Act1_03_RedLinesToRec_Green.mp4",
    codec: "h264",
  },
  {
    id: "Act1-03-RedLinesToRec-Alpha",
    file: "Act1_03_RedLinesToRec_Alpha.webm",
    codec: "vp9",
    pixelFormat: "yuva420p",
    imageFormat: "png",
  },
];

console.log("Bundling Remotion project for Act 1 assets...");
const serveUrl = await bundle({
  entryPoint: path.resolve(process.cwd(), "src/index.ts"),
  webpackOverride: (config) => config,
});

for (const job of JOBS) {
  const composition = await selectComposition({ serveUrl, id: job.id });
  const outputLocation = path.join(outDir, job.file);
  console.log(
    `Rendering ${job.file} (${composition.durationInFrames} frames @ ${composition.fps}fps)...`
  );
  await renderMedia({
    composition,
    serveUrl,
    codec: job.codec,
    outputLocation,
    ...(job.pixelFormat ? { pixelFormat: job.pixelFormat } : {}),
    ...(job.imageFormat ? { imageFormat: job.imageFormat } : {}),
  });
}

console.log(`Done! Exported ${JOBS.length} Act 1 files to ${outDir}`);
