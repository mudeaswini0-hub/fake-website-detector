export interface AnalysisResult {
  url: string;
  score: number;
  aiConfidence: number;
  classification: 'SAFE' | 'SUSPICIOUS' | 'FAKE';
  findings: string[];
  timestamp: number;
  aiReasoning?: string;
  details: {
    domainAge: string;
    serverLocation: string;
    communityRating: number;
    sslIssuer: string;
  };
}

export interface RuleResult {
  score: number;
  findings: string[];
}
