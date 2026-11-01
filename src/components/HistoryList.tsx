import React from 'react';
import { History, Trash2, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';
import { AnalysisRecord } from '../types';
import { formatPercentage } from '../utils/classifier';

interface HistoryListProps {
  history: AnalysisRecord[];
  onClearHistory: () => void;
  onSelectRecord: (record: AnalysisRecord) => void;
}

export const HistoryList: React.FC<HistoryListProps> = ({
  history,
  onClearHistory,
  onSelectRecord,
}) => {
  if (history.length === 0) return null;

  return (
    <section className="w-full mt-10 pt-6 border-t border-slate-200/80">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <History className="w-4 h-4 text-sky-700" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Recent Scans ({history.length}/5)
          </h2>
        </div>
        <button
          type="button"
          onClick={onClearHistory}
          className="text-xs text-slate-500 hover:text-rose-600 font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          title="Clear recent session history"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear
        </button>
      </div>

      <div className="flex flex-wrap gap-3 justify-start">
        {history.map((item) => {
          const badgeClass =
            item.statusType === 'healthy'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : item.statusType === 'danger'
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : 'bg-amber-50 text-amber-800 border-amber-200';

          const StatusIcon =
            item.statusType === 'healthy'
              ? CheckCircle2
              : item.statusType === 'danger'
              ? XCircle
              : AlertTriangle;

          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectRecord(item)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectRecord(item);
                }
              }}
              style={{ height: '78px', width: '165.664px' }}
              className="bg-white/90 hover:bg-white rounded-2xl p-2 border border-slate-200/90 shadow-2xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer text-left overflow-hidden shrink-0"
            >
              <img
                src={item.imageUrl}
                alt={item.topClass}
                className="w-12 h-12 object-cover rounded-xl bg-slate-100 shrink-0 border border-slate-200/60"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <StatusIcon className="w-3 h-3 shrink-0" />
                  <p className="text-[11px] font-bold text-slate-900 truncate leading-tight">
                    {item.topClass}
                  </p>
                </div>
                <div className="mt-1 flex items-center gap-1">
                  <span
                    className={`text-[9px] px-1 py-0.5 rounded font-bold border ${badgeClass} leading-none`}
                  >
                    {formatPercentage(item.topConfidence)}
                  </span>
                  <span className="text-[9px] text-slate-400 font-mono truncate">
                    {new Date(item.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
