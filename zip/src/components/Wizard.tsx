import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ArrowLeft, Search, Loader2 } from 'lucide-react';
import { ResearchParams } from '../types';
import { extractResearchParamsFromUrl } from '../services/gemini';

interface WizardProps {
  onComplete: (data: ResearchParams) => void;
}

export default function Wizard({ onComplete }: WizardProps) {
  const [step, setStep] = useState(0);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<ResearchParams>({
    market: '',
    product: '',
    websiteUrl: '',
    geography: '',
    questions: ''
  });

  const steps = [
    {
      title: "Any relevant website?",
      description: "Provide a URL to prepopulate the research fields (optional).",
      field: 'websiteUrl' as keyof ResearchParams,
      placeholder: "https://..."
    },
    {
      title: "What market or industry?",
      description: "e.g., 'smart home devices', 'pet food', 'B2B SaaS'",
      field: 'market' as keyof ResearchParams,
      placeholder: "Enter market or industry..."
    },
    {
      title: "Specific product or idea?",
      description: "Describe what you are exploring, or leave blank for general research.",
      field: 'product' as keyof ResearchParams,
      placeholder: "e.g., 'AI-powered dog feeder'"
    },
    {
      title: "Geographic focus?",
      description: "e.g., 'US only', 'Global', 'Europe'",
      field: 'geography' as keyof ResearchParams,
      placeholder: "Enter geographic focus..."
    },
    {
      title: "Specific questions?",
      description: "e.g., 'is this market growing?', 'who are the key players?'",
      field: 'questions' as keyof ResearchParams,
      placeholder: "Enter specific questions..."
    }
  ];

  const handleNext = async () => {
    setError(null);
    if (step === 0 && data.websiteUrl) {
      setIsExtracting(true);
      try {
        const extracted = await extractResearchParamsFromUrl(data.websiteUrl);
        
        const clean = (val?: string) => {
          if (!val) return '';
          const lower = val.toLowerCase();
          if (lower.includes('unknown') || lower.includes('n/a') || lower.includes('no url')) return '';
          return val;
        };

        setData(prev => ({
          ...prev,
          market: clean(extracted.market) || prev.market,
          product: clean(extracted.product) || prev.product,
          geography: clean(extracted.geography) || prev.geography,
          questions: clean(extracted.questions) || prev.questions,
        }));
        setStep(step + 1);
      } catch (err: any) {
        console.error("Failed to extract from URL", err);
        if (err?.message?.includes('429') || err?.message?.includes('RESOURCE_EXHAUSTED')) {
          setError("AI quota exceeded. Please skip the URL step or try again later.");
        } else {
          setError("Failed to analyze URL. Please skip or try another URL.");
        }
      }
      setIsExtracting(false);
    } else if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      onComplete(data);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const currentStep = steps[step];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-neutral-50">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl p-8 overflow-hidden relative">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-2 text-indigo-600 font-semibold">
            <Search className="w-5 h-5" />
            <span>Market Researcher</span>
          </div>
          <div className="text-sm text-neutral-400 font-medium">
            Step {step + 1} of {steps.length}
          </div>
        </div>

        <div className="h-2 w-full bg-neutral-100 rounded-full mb-8 overflow-hidden">
          <motion.div 
            className="h-full bg-indigo-600"
            initial={{ width: 0 }}
            animate={{ width: `${((step + 1) / steps.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>

        <div className="min-h-[200px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="text-2xl font-bold text-neutral-900 mb-2">{currentStep.title}</h2>
              <p className="text-neutral-500 mb-6">{currentStep.description}</p>
              
              <textarea
                autoFocus
                className="w-full p-4 border border-neutral-200 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none resize-none text-lg"
                rows={3}
                placeholder={currentStep.placeholder}
                value={data[currentStep.field]}
                onChange={(e) => setData({ ...data, [currentStep.field]: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (data[currentStep.field] || step !== 1) {
                      if (!isExtracting) handleNext();
                    }
                  }
                }}
              />
              {error && (
                <p className="mt-4 text-sm text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">
                  {error}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="flex justify-between mt-8">
          <button
            onClick={handleBack}
            disabled={step === 0}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors ${
              step === 0 ? 'text-neutral-300 cursor-not-allowed' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          
          <button
            onClick={handleNext}
            disabled={isExtracting || (step === 1 && !data.market)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-colors ${
              (step === 1 && !data.market) ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed' : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {isExtracting ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing URL...</>
            ) : step === steps.length - 1 ? (
              <>Start Research <ArrowRight className="w-4 h-4" /></>
            ) : (
              <>Next <ArrowRight className="w-4 h-4" /></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
