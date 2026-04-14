import { motion } from 'motion/react';
import { AnalysisResult } from '../types';

interface Props {
  result: AnalysisResult;
}

export default function AnalysisResultView({ result }: Props) {
  const isSafe = result.classification === 'SAFE';
  const isSuspicious = result.classification === 'SUSPICIOUS';
  const isFake = result.classification === 'FAKE';

  const colorClass = isSafe ? 'text-safe' : isSuspicious ? 'text-suspicious' : 'text-fake';
  const bgClass = isSafe ? 'bg-safe' : isSuspicious ? 'bg-suspicious' : 'bg-fake';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 h-full"
    >
      {/* Score Card */}
      <div className="card-theme p-6 flex flex-col items-center justify-center text-center">
        <div className="relative w-32 h-32 mb-4 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="58"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              className="text-border-theme"
            />
            <motion.circle
              cx="64"
              cy="64"
              r="58"
              stroke="currentColor"
              strokeWidth="8"
              fill="transparent"
              strokeDasharray={364.4}
              initial={{ strokeDashoffset: 364.4 }}
              animate={{ strokeDashoffset: 364.4 - (364.4 * result.score) / 100 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className={colorClass}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-extrabold">{result.score}%</span>
          </div>
        </div>

        <div className={`text-lg font-bold mb-1 ${colorClass}`}>
          {result.classification}
        </div>
        <div className="text-[10px] text-text-muted uppercase tracking-wider font-bold">
          AI Confidence: {result.aiConfidence}%
        </div>

        {(isFake || isSuspicious) && (
          <div className="mt-auto pt-6 w-full">
            <div className={`p-4 rounded-lg text-[11px] leading-relaxed text-left border ${
              isFake ? 'bg-fake/10 border-fake text-fake' : 'bg-suspicious/10 border-suspicious text-suspicious'
            }`}>
              ⚠️ {isFake ? 'Dangerous website. Do NOT enter personal data. High risk factors detected.' : 'Potential phishing attempt. Exercise caution when interacting with this site.'}
            </div>
          </div>
        )}
      </div>

      {/* Details Card */}
      <div className="card-theme p-6 flex flex-col">
        <h3 className="text-[10px] font-bold uppercase tracking-[1px] text-text-muted mb-4">
          Risk Analysis Summary
        </h3>
        
        <div className="flex-1 space-y-0">
          {result.findings.map((finding, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-start gap-3 py-3 border-b border-border-theme last:border-0"
            >
              <div className={`mt-1 w-4 h-4 rounded-[4px] flex-shrink-0 ${bgClass}`} />
              <div className="flex flex-col">
                <span className="text-sm font-bold leading-tight mb-0.5">{finding}</span>
                <span className="text-[11px] text-text-muted leading-tight">
                  Security indicator flagged during structural analysis.
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
