import path from "node:path";
import fs from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const outDir = path.resolve(process.cwd(), "out/stills");
fs.mkdirSync(outDir, { recursive: true });

// Remove stale PNGs before rendering new set
for (const entry of fs.readdirSync(outDir)) {
  if (entry.toLowerCase().endsWith(".png")) {
    fs.unlinkSync(path.join(outDir, entry));
  }
}

const STILLS = [
  { compositionId: "Scene01", ratio: 0.24, file: "01a_macro_early.png" },
  { compositionId: "Scene01", ratio: 0.82, file: "01b_macro_full.png" },
  { compositionId: "Scene02", ratio: 0.25, file: "02a_audit_early.png" },
  { compositionId: "Scene02", ratio: 0.84, file: "02b_grad_full.png" },
  { compositionId: "Scene03", ratio: 0.85, file: "03_fragmented_apps.png" },
  { compositionId: "Scene04", ratio: 0.34, file: "04a_split_42.png" },
  { compositionId: "Scene04", ratio: 0.84, file: "04b_chatbot_gap.png" },
  { compositionId: "Scene05", ratio: 0.82, file: "05_lyra_reveal.png" },
  { compositionId: "Scene06", ratio: 0.19, file: "06a_capability_qa.png" },
  { compositionId: "Scene06", ratio: 0.40, file: "06b_capability_gpa.png" },
  { compositionId: "Scene06", ratio: 0.64, file: "06c_capability_notify.png" },
  { compositionId: "Scene06", ratio: 0.92, file: "06d_capability_consent.png" },
  { compositionId: "Scene07", ratio: 0.92, file: "07_three_beneficiaries.png" },
  { compositionId: "Scene08", ratio: 0.84, file: "08_outro_touchgrass.png" },
];

const entryPoint = path.resolve(process.cwd(), "src/index.ts");
console.log("Bundling Remotion project...");
const serveUrl = await bundle({
  entryPoint,
  webpackOverride: (config) => config,
});

const compCache = new Map();

for (const item of STILLS) {
  let composition = compCache.get(item.compositionId);
  if (!composition) {
    composition = await selectComposition({
      serveUrl,
      id: item.compositionId,
    });
    compCache.set(item.compositionId, composition);
  }

  const frame = Math.min(
    composition.durationInFrames - 1,
    Math.max(0, Math.round(composition.durationInFrames * item.ratio))
  );
  const output = path.join(outDir, item.file);

  console.log(`Rendering ${item.file} (${item.compositionId} @ frame ${frame}/${composition.durationInFrames})`);
  await renderStill({
    composition,
    serveUrl,
    output,
    frame,
    imageFormat: "png",
  });
}

console.log(`Done! Rendered ${STILLS.length} stills to ${outDir}`);
