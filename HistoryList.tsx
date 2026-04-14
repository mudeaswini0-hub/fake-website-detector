import { motion, AnimatePresence } from 'motion/react';
import { History, Trash2, Clock } from 'lucide-react';
import { AnalysisResult } from '../types';

interface Props {
  history: AnalysisResult[];
  onClear: () => void;
  onSelect: (result: AnalysisResult) => void;
}

export default function HistoryList({ history, onClear, onSelect }: Props) {
  return (
    <div className="card-theme h-full flex flex-col overflow-hidden">
      <div className="p-6 border-b border-border-theme flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-[10px] font-bold uppercase tracking-[1px] text-text-muted">Recent History</h3>
        </div>
        {history.length > 0 && (
          <button 
            onClick={onClear}
            className="p-2 hover:bg-fake/10 text-fake rounded-full transition-colors"
            title="Clear History"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence mode="popLayout">
          {history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-20 p-8">
              <Clock className="w-12 h-12 mb-2" />
              <p className="text-sm">No recent activity</p>
            </div>
          ) : (
            history.map((item) => (
              <motion.button
                key={item.timestamp}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                onClick={() => onSelect(item)}
                className="w-full text-left p-3 bg-bg-primary rounded-[8px] border border-border-theme hover:border-accent transition-all group"
              >
                <span className="block font-mono text-[11px] text-text-main truncate mb-1.5 opacity-80 group-hover:opacity-100">
                  {item.url.replace(/^https?:\/\//, '')}
                </span>
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className={
                    item.classification === 'SAFE' ? 'text-safe' :
                    item.classification === 'SUSPICIOUS' ? 'text-suspicious' :
                    'text-fake'
                  }>
                    {item.classification}
                  </span>
                  <span className="text-text-muted opacity-60">
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </motion.button>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
