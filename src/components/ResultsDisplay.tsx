import React from 'react';
import { AlertTriangle, CheckCircle2, XCircle, Info } from 'lucide-react';
import { PredictionResult } from '../types';
import {
  determineStatusType,
  formatPercentage,
  isLowConfidence,
  LOW_CONFIDENCE_THRESHOLD,
} from '../utils/classifier';

interface ResultsDisplayProps {
  predictions: PredictionResult[];
  isAnalyzing: boolean;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  predictions,
  isAnalyzing,
}) => {
  if (predictions.length === 0) {
    return (
      <div className="w-full mt-6 py-6 text-center text-slate-400">
        <p className="text-sm">Upload or capture a coral picture to see real-time health analysis.</p>
      </div>
    );
  }

  const topPrediction = predictions[0];
  const topStatus = determineStatusType(topPrediction.className);
  const isLowConf = isLowConfidence(topPrediction.probability, LOW_CONFIDENCE_THRESHOLD);

  // Badge styles
  const badgeConfig = {
    healthy: {
      bg: 'bg-emerald-500 text-white shadow-emerald-200',
      border: 'border-emerald-600',
      icon: CheckCircle2,
      label: 'Healthy Reef Condition',
      subtext: 'Pigmentation and living tissue detected',
    },
    danger: {
      bg: 'bg-rose-600 text-white shadow-rose-200',
      border: 'border-rose-700',
      icon: XCircle,
      label: 'Bleached / At Risk',
      subtext: 'High probability of thermal stress or pigment loss',
    },
    warning: {
      bg: 'bg-amber-500 text-white shadow-amber-200',
      border: 'border-amber-600',
      icon: AlertTriangle,
      label: 'Undetermined State',
      subtext: 'Re-evaluate with a closer high-contrast shot',
    },
  }[topStatus];

  const StatusIcon = badgeConfig.icon;

  return (
    <div className="w-full mt-6 space-y-6">
      {/* Top Classification Badge as requested */}
      <div
        className={`w-full p-4 md:p-5 rounded-2xl shadow-md border ${badgeConfig.bg} ${badgeConfig.border} flex flex-col sm:flex-row items-center justify-between gap-4 transition-all duration-300`}
      >
        <div className="flex items-center gap-3.5 text-center sm:text-left">
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
            <StatusIcon className="w-7 h-7 text-white" />
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider font-bold opacity-90">
              Primary Assessment
            </div>
            <div className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {topPrediction.className}
            </div>
            <div className="text-xs opacity-90">{badgeConfig.subtext}</div>
          </div>
        </div>

        <div className="text-center sm:text-right bg-white/15 px-4 py-2 rounded-xl backdrop-blur-xs">
          <div className="text-xs uppercase tracking-wider font-semibold opacity-90">
            Confidence
          </div>
          <div className="text-3xl font-black font-mono">
            {formatPercentage(topPrediction.probability)}
          </div>
        </div>
      </div>

      {/* Low-confidence warning banner if < 60% */}
      {isLowConf && (
        <div 
          role="alert"
          className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300/80 text-amber-900 flex items-start gap-3 shadow-sm animate-fade-in"
        >
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs md:text-sm">
            <p className="font-bold">Low Confidence Warning ({formatPercentage(topPrediction.probability)} &lt; 60%)</p>
            <p className="mt-0.5 text-amber-800">
              The photo may be blurry, not coral, or unlike the training photos. For a more dependable classification, please try a clearer, closer, well-lit photo of the coral colony.
            </p>
          </div>
        </div>
      )}

      {/* Horizontal Probability Bars matching the drawing */}
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-5 md:p-6 border border-slate-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Class Probabilities
          </h2>
          <span className="text-xs text-slate-400">Teachable Machine Model</span>
        </div>

        <div className="space-y-4 pt-1">
          {predictions.map((pred) => {
            const status = determineStatusType(pred.className);
            const pct = Math.round(pred.probability * 100);

            // Bar color styles matching drawing
            const barColor =
              status === 'healthy'
                ? 'bg-emerald-500'
                : status === 'danger'
                ? 'bg-rose-500'
                : 'bg-amber-500';

            return (
              <div key={pred.className} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm md:text-base font-semibold text-slate-800">
                  <span className="capitalize">{pred.className}</span>
                  <span className="font-mono text-slate-700">{pct}%</span>
                </div>

                {/* Capsule shaped bar matching the paper drawing */}
                <div 
                  className="w-full h-7 bg-slate-100 rounded-full border-2 border-slate-300/90 p-0.5 overflow-hidden flex items-center shadow-inner relative"
                  aria-label={`${pred.className} confidence ${pct} percent`}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${barColor} flex items-center justify-end pr-2`}
                    style={{ width: `${Math.max(pct, 2)}%` }}
                  >
                    {/* Vertical tick separator like the pencil line drawn in the paper capsule */}
                    <div className="w-1 h-3.5 bg-white/70 rounded-full"></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
