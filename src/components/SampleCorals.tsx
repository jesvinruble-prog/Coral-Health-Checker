import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { createSampleCorals, SampleCoral } from '../utils/sampleImages';

interface SampleCoralsProps {
  onSelectSample: (sample: SampleCoral) => void;
  disabled: boolean;
}

export const SampleCorals: React.FC<SampleCoralsProps> = ({
  onSelectSample,
  disabled,
}) => {
  const samples = useMemo(() => createSampleCorals(), []);

  if (samples.length === 0) return null;

  return (
    <div className="w-full mt-4 p-3 bg-sky-50/70 border border-sky-200/60 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-1.5 text-sky-900 font-semibold shrink-0">
        <Sparkles className="w-3.5 h-3.5 text-sky-600" />
        <span>Quick Test Presets:</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-end">
        {samples.map((sample) => (
          <button
            key={sample.id}
            type="button"
            disabled={disabled}
            onClick={() => onSelectSample(sample)}
            className="px-2.5 py-1.5 bg-white hover:bg-sky-100 disabled:opacity-50 text-slate-700 font-medium rounded-xl border border-sky-200 shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
            title={sample.description}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                sample.type === 'healthy'
                  ? 'bg-emerald-500'
                  : sample.type === 'bleached'
                  ? 'bg-rose-500'
                  : 'bg-amber-500'
              }`}
            />
            {sample.name}
          </button>
        ))}
      </div>
    </div>
  );
};
