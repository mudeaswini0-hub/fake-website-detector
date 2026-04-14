import { RuleResult } from '../types';

const PHISHING_KEYWORDS = ['login', 'secure', 'verify', 'update', 'bank', 'account', 'signin', 'wp-admin', 'pay', 'free', 'gift'];

const BRANDS = [
  { name: 'amazon', official: ['amazon.com', 'amazon.in', 'amazon.co.uk'] },
  { name: 'google', official: ['google.com', 'google.co.in'] },
  { name: 'sbi', official: ['sbi.co.in', 'onlinesbi.sbi'] },
  { name: 'paypal', official: ['paypal.com'] },
  { name: 'microsoft', official: ['microsoft.com', 'live.com', 'outlook.com'] },
  { name: 'apple', official: ['apple.com', 'icloud.com'] },
  { name: 'facebook', official: ['facebook.com', 'fb.com'] },
];

export function analyzeURL(url: string): RuleResult {
  let score = 0;
  const findings: string[] = [];

  try {
    const urlObj = new URL(url.startsWith('http') ? url : `http://${url}`);
    const hostname = urlObj.hostname.toLowerCase();
    const fullUrl = url.toLowerCase();

    // 1. HTTPS Check
    if (!url.startsWith('https://')) {
      score += 15;
      findings.push('Non-secure connection (HTTP)');
    }

    // 2. URL Length
    if (url.length > 50) {
      score += 10;
      findings.push('Abnormally long URL structure');
    }

    // 3. Subdomain Detection (Dots)
    const dotCount = (hostname.match(/\./g) || []).length;
    if (dotCount > 2) {
      score += 15;
      findings.push(`Too many subdomains detected (${dotCount} dots)`);
    }

    // 4. IP Address Usage
    const ipRegex = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
    if (ipRegex.test(hostname)) {
      score += 30;
      findings.push('URL uses raw IP address instead of domain name');
    }

    // 5. Hyphen Detection
    if (hostname.includes('-')) {
      score += 15;
      findings.push('Contains suspicious hyphens in domain');
    }

    // 6. Suspicious Symbols
    if (fullUrl.includes('@')) {
      score += 20;
      findings.push('Contains user-info symbol (@)');
    }

    // 7. Keyword Detection
    const foundKeywords = PHISHING_KEYWORDS.filter(kw => fullUrl.includes(kw));
    if (foundKeywords.length > 0) {
      score += 20;
      findings.push(`Contains suspicious keyword(s): ${foundKeywords.join(', ')}`);
    }

    // 8. Brand Spoof Detection
    for (const brand of BRANDS) {
      if (hostname.includes(brand.name)) {
        const isOfficial = brand.official.some(domain => hostname === domain || hostname.endsWith('.' + domain));
        if (!isOfficial) {
          score += 35;
          findings.push(`Possible brand spoofing detected: "${brand.name}"`);
          break;
        }
      }
    }

  } catch (e) {
    score = 100;
    findings.push('Invalid URL format');
  }

  return {
    score: Math.min(score, 50), // Cap at 50 for the combined formula
    findings
  };
}

export function calculateAIConfidence(url: string): number {
  try {
    const urlLower = url.toLowerCase();
    const urlObj = new URL(url.startsWith('http') ? url : `http://${url}`);
    const hostname = urlObj.hostname.toLowerCase();

    // Features (0 or 1)
    const f_length = url.length > 60 ? 1 : 0;
    const f_keywords = PHISHING_KEYWORDS.some(kw => urlLower.includes(kw)) ? 1 : 0;
    const f_hyphens = hostname.includes('-') ? 1 : 0;
    const f_dots = (hostname.match(/\./g) || []).length > 2 ? 1 : 0;
    
    // Brand spoof feature
    let f_brand_spoof = 0;
    for (const brand of BRANDS) {
      if (hostname.includes(brand.name)) {
        const isOfficial = brand.official.some(domain => hostname === domain || hostname.endsWith('.' + domain));
        if (!isOfficial) {
          f_brand_spoof = 1;
          break;
        }
      }
    }

    // Weights (Simulated Logistic Regression)
    const w_length = 0.8;
    const w_keywords = 2.5;
    const w_hyphens = 1.8;
    const w_dots = 1.5;
    const w_brand_spoof = 4.0;

    const bias = -3.0;

    // Weighted Sum (x)
    const x = (f_length * w_length) + 
              (f_keywords * w_keywords) + 
              (f_hyphens * w_hyphens) + 
              (f_dots * w_dots) + 
              (f_brand_spoof * w_brand_spoof) + 
              bias;

    // Sigmoid Function: 1 / (1 + e^-x)
    const probability = 1 / (1 + Math.exp(-x));
    
    return Math.round(probability * 100);
  } catch (e) {
    return 100; // Default to high risk for malformed URLs
  }
}
