import { motion } from 'motion/react';
import { Search, Shield, Globe, Cpu } from 'lucide-react';
import { useState, useEffect } from 'react';

const STEPS = [
  { icon: Globe, label: 'Connecting to server...' },
  { icon: Search, label: 'Analyzing URL structure...' },
  { icon: Shield, label: 'Checking security certificates...' },
  { icon: Cpu, label: 'Evaluating risk with AI engine...' },
];

export default function ScanningAnimation() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="card-theme p-12 h-full flex flex-col items-center justify-center space-y-8">
      <div className="relative">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
          className="w-24 h-24 border-4 border-border-theme border-t-accent rounded-full"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            key={currentStep}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-accent"
          >
            {(() => {
              const Icon = STEPS[currentStep].icon;
              return <Icon className="w-8 h-8" />;
            })()}
          </motion.div>
        </div>
      </div>

      <div className="text-center space-y-2">
        <h3 className="font-bold text-xl tracking-tight">Scanning Website</h3>
        <p className="text-text-muted text-sm animate-pulse uppercase tracking-widest font-bold text-[10px]">
          {STEPS[currentStep].label}
        </p>
      </div>

      <div className="w-full max-w-xs flex gap-1">
        {STEPS.map((_, i) => (
          <div 
            key={i} 
            className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
              i <= currentStep ? 'bg-accent' : 'bg-border-theme'
            }`} 
          />
        ))}
      </div>
    </div>
  );
}
