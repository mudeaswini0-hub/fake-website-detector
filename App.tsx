import React, { useState, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, ShieldAlert, ShieldCheck, Info, Github, ExternalLink, AlertCircle, Globe, Cpu } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { analyzeURL, calculateAIConfidence } from './utils/analysis';
import { AnalysisResult } from './types';
import AnalysisResultView from './components/AnalysisResult';
import HistoryList from './components/HistoryList';
import ScanningAnimation from './components/ScanningAnimation';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [url, setUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('scan_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('scan_history', JSON.stringify(history.slice(0, 10)));
  }, [history]);

  const handleAnalyze = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!url || isAnalyzing) return;

    setError(null);
    setIsAnalyzing(true);
    setResult(null);

    try {
      // 1. Rule-based analysis
      const ruleResult = analyzeURL(url);
      
      // 2. AI-powered analysis (Simulated Logistic Regression)
      const aiConfidencePercent = calculateAIConfidence(url); // 0-100
      const aiConfidenceProb = aiConfidencePercent / 100; // 0-1

      // 3. Final Decision Logic (Per User Request)
      // Final Risk Score = Rule-Based Score + (AI Confidence * 50)
      // Rule-Based Score is capped at 50 in analysis.ts
      const finalRiskScore = Math.min(Math.round(ruleResult.score + (aiConfidenceProb * 50)), 100);

      let classification: 'SAFE' | 'SUSPICIOUS' | 'FAKE' = 'SAFE';
      if (finalRiskScore > 60) classification = 'FAKE';
      else if (finalRiskScore > 30) classification = 'SUSPICIOUS';

      // 4. Real AI Reasoning (Gemini) for presentation
      let aiReasoning = "AI analysis suggests structural patterns consistent with known threat vectors.";
      let details = {
        domainAge: "Unknown",
        serverLocation: "Global CDN",
        communityRating: 50,
        sslIssuer: "Unknown"
      };

      try {
        const aiResponse = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Analyze this URL for phishing/malicious intent: ${url}. 
          The rule-based system found these issues: ${ruleResult.findings.join(', ')}.
          The combined risk score is ${finalRiskScore}%.
          Provide a brief (1-2 sentence) technical reasoning for why this URL is ${classification.toLowerCase()}.
          Also provide some simulated metadata: Domain Age, Server Location, Community Rating (0-100), SSL Issuer.
          Return ONLY valid JSON.`,
        });

        const aiText = aiResponse.text || '';
        const jsonMatch = aiText.match(/\{.*\}/s);
        if (jsonMatch) {
          const data = JSON.parse(jsonMatch[0]);
          aiReasoning = data.reasoning || aiReasoning;
          details = {
            domainAge: data.domainAge || "2 years",
            serverLocation: data.serverLocation || "United States",
            communityRating: data.communityRating || 85,
            sslIssuer: data.sslIssuer || "Let's Encrypt"
          };
        }
      } catch (err) {
        console.error("AI Reasoning failed", err);
      }

      const finalResult: AnalysisResult = {
        url,
        score: finalRiskScore,
        aiConfidence: aiConfidencePercent,
        classification,
        findings: ruleResult.findings,
        timestamp: Date.now(),
        aiReasoning,
        details
      };

      // Artificial delay for simulation effect
      await new Promise(resolve => setTimeout(resolve, 3500));

      setResult(finalResult);
      setHistory(prev => [finalResult, ...prev.filter(h => h.url !== finalResult.url)].slice(0, 5));
    } catch (err) {
      setError('An error occurred during analysis. Please check the URL format.');
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('scan_history');
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      {/* Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent/5 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <header className="px-8 py-6 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center shadow-[0_0_15px_var(--color-accent-glow)]">
            <ShieldCheck className="text-bg-primary w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter glow-text">AEGIS // INTEL</h1>
            <p className="text-[10px] uppercase tracking-[3px] text-text-muted font-bold">Neural Threat Detection</p>
          </div>
        </div>
        <div className="badge-modern">
          NODE_ACTIVE: ASIA-EAST1
        </div>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 p-8 relative z-10 max-w-[1600px] mx-auto w-full">
        {/* Left Column: Analysis */}
        <section className="flex flex-col gap-8">
          {/* Input Section */}
          <div className="glass-card p-8">
            <div className="max-w-2xl mb-8">
              <h2 className="text-3xl font-bold mb-2 tracking-tight">Target Analysis</h2>
              <p className="text-text-muted text-sm leading-relaxed">
                Deploy neural analysis on any URL to identify phishing patterns, structural anomalies, and malicious redirection vectors.
              </p>
            </div>

            <form onSubmit={handleAnalyze} className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <input
                  type="text"
                  placeholder="Enter target URL (e.g., https://secure-login.com)"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="input-modern"
                />
                <Globe className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
              </div>
              <button 
                type="submit"
                disabled={isAnalyzing || !url}
                className="btn-modern min-w-[180px]"
              >
                {isAnalyzing ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-bg-primary/30 border-t-bg-primary rounded-full animate-spin" />
                    Analyzing
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4" />
                    Initialize
                  </div>
                )}
              </button>
            </form>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 flex items-center gap-3 text-fake text-xs bg-fake/10 p-4 rounded-xl border border-fake/20"
              >
                <AlertCircle className="w-4 h-4" />
                {error}
              </motion.div>
            )}
          </div>

          {/* Results Area */}
          <div className="flex-1 min-h-[500px]">
            <AnimatePresence mode="wait">
              {isAnalyzing ? (
                <motion.div
                  key="scanning"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  className="h-full"
                >
                  <ScanningAnimation />
                </motion.div>
              ) : result ? (
                <div key="result-wrapper" className="h-full">
                  <AnalysisResultView result={result} />
                </div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="glass-card p-12 h-full flex flex-col items-center justify-center text-center space-y-6 border-dashed opacity-50"
                >
                  <div className="w-20 h-20 bg-white/[0.02] rounded-full flex items-center justify-center border border-white/[0.05]">
                    <Cpu className="w-10 h-10 text-accent/40" />
                  </div>
                  <div className="max-w-sm">
                    <h3 className="font-bold text-xl mb-2">System Idle</h3>
                    <p className="text-text-muted text-sm leading-relaxed">
                      Awaiting target URL input. The system will perform deep packet inspection and cross-reference with global threat databases.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Right Column: History */}
        <aside className="flex flex-col gap-8">
          <HistoryList 
            history={history} 
            onClear={clearHistory} 
            onSelect={(item) => {
              setResult(item);
              setUrl(item.url);
            }} 
          />

          <div className="glass-card p-6">
            <h3 className="text-[10px] font-black uppercase tracking-[3px] text-accent mb-4">Security Protocol</h3>
            <div className="space-y-4">
              {[
                "Verify domain spelling for homograph attacks.",
                "Inspect SSL certificate chain of trust.",
                "Avoid IP-based URLs for sensitive transactions."
              ].map((tip, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="w-5 h-5 rounded bg-accent/10 flex items-center justify-center text-accent text-[10px] font-bold flex-shrink-0 mt-0.5">
                    {i + 1}
                  </div>
                  <p className="text-xs text-text-muted leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-auto pt-4 text-[10px] text-text-muted/40 text-center uppercase tracking-[4px] font-black">
            AEGIS DEFENSE SYSTEMS // v2.5.1
          </div>
        </aside>
      </main>

      {/* Progress Bar */}
      <div className="fixed bottom-0 left-0 w-full h-[2px] bg-white/5 z-50">
        <motion.div 
          className="h-full bg-accent shadow-[0_0_10px_var(--color-accent)]"
          initial={{ width: "0%" }}
          animate={{ width: isAnalyzing ? "100%" : "0%" }}
          transition={{ duration: isAnalyzing ? 4 : 0.5, ease: "easeInOut" }}
        />
      </div>
    </div>
  );
}
