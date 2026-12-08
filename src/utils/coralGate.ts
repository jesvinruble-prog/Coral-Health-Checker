/**
 * CORAL GATE
 * Runs BEFORE the health model and answers one question: "is this a coral photo?"
 * Uses a pre-trained CLIP model in the browser, so no training and no API key.
 */

// Served by this site itself (get-checker.mjs puts the files there during the build)
const LIBRARY_URL = '/ai/lib/transformers.min.js';
const CHECKER_MODEL = 'Xenova/clip-vit-base-patch32';

/** Raise (e.g. 0.7) if non-corals get through. Lower (e.g. 0.35) if real corals get rejected. */
export const CORAL_THRESHOLD = 0.5;

const CORAL_LABELS = [
  'a coral underwater',
  'a coral reef',
  'a bleached white coral',
  'a dead or diseased coral',
];

/** To block something new, add a description of it here. */
const OTHER_LABELS = [
  'a human face',
  'a person',
  'a dog, cat or other land animal',
  'a bird or insect',
  'a fish or sea animal with no coral',
  'open water, sand or rocks with no coral',
  'a plant, tree or flower on land',
  'food',
  'a room or furniture',
  'a building or street',
  'a vehicle',
  'an everyday object or gadget',
  'a screenshot, document or text',
  'a logo, drawing or cartoon',
  'a mountain, sky or landscape',
  'a blank or single color picture',
];

type Classifier = (
  image: string,
  labels: string[]
) => Promise<{ label: string; score: number }[]>;

let checkerPromise: Promise<Classifier> | null = null;

/** Downloads the checker once; the browser caches it for later visits. */
export function loadCoralGate(): Promise<Classifier> {
  if (!checkerPromise) {
    checkerPromise = (async () => {
      const lib = await import(/* @vite-ignore */ LIBRARY_URL);
      lib.env.allowLocalModels = true;
      lib.env.allowRemoteModels = false;
      lib.env.localModelPath = '/ai/models/';
      lib.env.backends.onnx.wasm.wasmPaths = '/ai/lib/';
      return (await lib.pipeline('zero-shot-image-classification', CHECKER_MODEL, {
        dtype: 'q8',
      })) as Classifier;
    })();
    // If the download fails, allow the next upload to try again
    checkerPromise.catch(() => {
      checkerPromise = null;
    });
  }
  return checkerPromise;
}

export async function isCoralPhoto(imageUrl: string): Promise<boolean> {
  const classify = await loadCoralGate();
  const results = await classify(imageUrl, [...CORAL_LABELS, ...OTHER_LABELS]);
  const coralScore = results
    .filter((r) => CORAL_LABELS.includes(r.label))
    .reduce((sum, r) => sum + r.score, 0);
  console.info('Coral score:', coralScore.toFixed(2), 'Top guess:', results[0]?.label);
  return coralScore >= CORAL_THRESHOLD;
}
