export interface PredictionResult {
  className: string;
  probability: number;
}

export interface AnalysisRecord {
  id: string;
  timestamp: number;
  imageUrl: string;
  topClass: string;
  topConfidence: number;
  predictions: PredictionResult[];
  statusType: 'healthy' | 'danger' | 'warning';
}

export type HealthStatusType = 'healthy' | 'danger' | 'warning';

export interface TeachableMachineModel {
  predict: (image: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement) => Promise<PredictionResult[]>;
  getTotalClasses?: () => number;
  getClassLabels?: () => string[];
}

declare global {
  interface Window {
    tmImage?: {
      load: (modelUrl: string, metadataUrl: string) => Promise<TeachableMachineModel>;
    };
    tf?: unknown;
  }
}
