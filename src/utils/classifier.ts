import { HealthStatusType, PredictionResult, TeachableMachineModel } from '../types';

/**
 * HOSTED MODEL LINK
 * Keep this clearly labeled constant at the top of the script so it can be changed easily.
 * Must end with a trailing slash as per Teachable Machine API requirements.
 */
export const MODEL_URL = 'https://teachablemachine.withgoogle.com/models/TiYAYFStE/';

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
 * Red: contains bleach, disease, dead, damage, sick keywords
 * Yellow: ambiguous or other
 */
export function determineStatusType(className: string): HealthStatusType {
  const normalized = (className || '').toLowerCase().trim();

  // Check danger keywords first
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
 * Asynchronously loads the Teachable Machine model from the hosted URL.
 */
export async function loadModel(customUrl = MODEL_URL): Promise<TeachableMachineModel> {
  const url = customUrl.endsWith('/') ? customUrl : `${customUrl}/`;
  const modelJsonUrl = `${url}model.json`;
  const metadataJsonUrl = `${url}metadata.json`;

  if (typeof window === 'undefined') {
    throw new Error('Window environment is required to load Teachable Machine');
  }

  if (!window.tmImage) {
    throw new Error(
      'Teachable Machine library is not loaded. Please verify your internet connection and CDN scripts.'
    );
  }

  try {
    const loadedModel = await window.tmImage.load(modelJsonUrl, metadataJsonUrl);
    return loadedModel;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to load Teachable Machine model from ${url}. (${msg})`);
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
