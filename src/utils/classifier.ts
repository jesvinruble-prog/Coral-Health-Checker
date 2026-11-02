import { HealthStatusType, PredictionResult, TeachableMachineModel } from '../types';

/**
 * HOSTED MODEL LINK
 * Keep this clearly labeled constant at the top of the script so it can be changed easily.
 * Must end with a trailing slash as per Teachable Machine API requirements.
 */
export const MODEL_URL = 'https://teachablemachine.withgoogle.com/models/mOT4z1xRy/';

/**
 * LOCAL SAME-ORIGIN MODEL FALLBACK
 * Bundled directly in /public/model/ to guarantee 100% reliable loading on
 * school networks (e.g., Securly, Lightspeed, GoGuardian) that block external domains.
 */
export const LOCAL_MODEL_URL = '/model/';

/**
 * Editable keyword lists for health classification.
 * Matches keywords against dynamic class names returned by the model.
 */
export const HEALTHY_KEYWORDS: readonly string[] = [
  'healthy',
  'normal',
  'thriving',
  'good',
  'clean'
];

export const DANGER_KEYWORDS: readonly string[] = [
  'bleach',
  'bleached',
  'disease',
  'diseased',
  'dead',
  'damage',
  'damaged',
  'sick',
  'unhealthy'
];

/**
 * Threshold below which we flag an image as low-confidence.
 */
export const LOW_CONFIDENCE_THRESHOLD = 0.60;

/**
 * Determine health status styling from class name.
 * Green: contains healthy keywords
 * Red: contains bleach, disease, dead, damage, sick, unhealthy keywords
 * Yellow: ambiguous or other
 */
export function determineStatusType(className: string): HealthStatusType {
  const normalized = (className || '').toLowerCase().trim();

  // Check danger keywords first (e.g. 'unhealthy', 'bleached')
  for (const keyword of DANGER_KEYWORDS) {
    if (normalized.includes(keyword)) {
      return 'danger';
    }
  }

  // Check healthy keywords
  for (const keyword of HEALTHY_KEYWORDS) {
    if (normalized.includes(keyword)) {
      return 'healthy';
    }
  }

  return 'warning';
}

/**
 * Sorts predictions with highest probability first.
 */
export function sortPredictions(predictions: PredictionResult[]): PredictionResult[] {
  return [...predictions].sort((a, b) => b.probability - a.probability);
}

/**
 * Checks if top confidence is under the threshold (e.g. 60%).
 */
export function isLowConfidence(confidence: number, threshold = LOW_CONFIDENCE_THRESHOLD): boolean {
  return confidence < threshold;
}

/**
 * Format a probability as a rounded integer percentage.
 */
export function formatPercentage(probability: number): string {
  const pct = Math.max(0, Math.min(100, Math.round(probability * 100)));
  return `${pct}%`;
}

/**
 * Ensures TensorFlow.js and Teachable Machine libraries are loaded into window,
 * automatically falling back to local /vendor/ files if CDNs are blocked on school networks.
 */
export async function ensureLibrariesLoaded(): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  // Poll for libraries initialized by index.html loader
  let attempts = 0;
  while ((!window.tmImage || !window.tf) && attempts < 25) {
    await new Promise((r) => setTimeout(r, 150));
    attempts++;
  }

  // If tf is still missing (e.g. ultra-strict network block), inject local /vendor/tf.min.js
  if (!window.tf) {
    await new Promise<boolean>((resolve) => {
      const s = document.createElement('script');
      s.src = '/vendor/tf.min.js';
      s.async = false;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  // Once tf is confirmed, inject local /vendor/teachablemachine-image.min.js
  if (!window.tmImage && window.tf) {
    await new Promise<boolean>((resolve) => {
      const s = document.createElement('script');
      s.src = '/vendor/teachablemachine-image.min.js';
      s.async = false;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.head.appendChild(s);
    });
  }

  return !!(window.tmImage && window.tf);
}

/**
 * Asynchronously loads the Teachable Machine model.
 * Resilient to school firewalls: tries the hosted Google link first (home network),
 * and automatically falls back to the bundled local same-origin model at /model/
 * if the school network blocks external domain requests.
 */
export async function loadModel(customUrl = MODEL_URL): Promise<TeachableMachineModel> {
  if (typeof window === 'undefined') {
    throw new Error('Window environment is required to load Teachable Machine');
  }

  // Ensure libraries are present (auto-heals CDN blocks on school networks)
  await ensureLibrariesLoaded();

  if (!window.tmImage) {
    throw new Error(
      'Teachable Machine library is not loaded. Please verify your connection or local vendor files.'
    );
  }

  const normalizedPrimary = customUrl.endsWith('/') ? customUrl : `${customUrl}/`;

  // First attempt: Primary URL (for home network or unrestricted connections)
  try {
    const loadedModel = await window.tmImage.load(
      `${normalizedPrimary}model.json`,
      `${normalizedPrimary}metadata.json`
    );
    return loadedModel;
  } catch (primaryError) {
    // If running on a school network that blocks teachablemachine.withgoogle.com,
    // seamlessly fall back to the bundled local same-origin model at /model/
    if (normalizedPrimary !== LOCAL_MODEL_URL) {
      console.warn(
        `Primary model URL (${normalizedPrimary}) was unreachable (e.g. school network firewall block). Falling back to bundled local model at ${LOCAL_MODEL_URL}...`,
        primaryError
      );
      try {
        const localModel = await window.tmImage.load(
          `${LOCAL_MODEL_URL}model.json`,
          `${LOCAL_MODEL_URL}metadata.json`
        );
        return localModel;
      } catch (localError) {
        const msg = localError instanceof Error ? localError.message : String(localError);
        throw new Error(`Failed to load both primary and local fallback model. (${msg})`);
      }
    }
    throw primaryError;
  }
}

/**
 * Runs inference on an image element and returns sorted predictions.
 */
export async function classifyImage(
  model: TeachableMachineModel,
  element: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): Promise<PredictionResult[]> {
  if (!model) {
    throw new Error('Model is not initialized.');
  }

  const rawPredictions = await model.predict(element);
  return sortPredictions(rawPredictions);
}
