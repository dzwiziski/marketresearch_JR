/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import Wizard from './components/Wizard';
import Loading from './components/Loading';
import Results from './components/Results';
import { ResearchParams, AgentResults } from './types';

export default function App() {
  const [step, setStep] = useState<'wizard' | 'loading' | 'results' | 'error'>('wizard');
  const [params, setParams] = useState<ResearchParams | null>(null);
  const [results, setResults] = useState<AgentResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleWizardComplete = (data: ResearchParams) => {
    setParams(data);
    setStep('loading');
  };

  const handleLoadingComplete = (data: AgentResults) => {
    setResults(data);
    setStep('results');
  };

  const handleError = (err: any) => {
    console.error(err);
    let errorMessage = err.message || "An error occurred during research.";
    if (errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')) {
      errorMessage = "AI quota exceeded. The system is currently receiving too many requests. Please try again in a few minutes.";
    } else if (errorMessage.includes('JSON')) {
      errorMessage = "The AI returned an incomplete or invalid response. Please try again or refine your request.";
    } else if (errorMessage.includes('urls to lookup exceeds the limit')) {
      errorMessage = "You have included too many URLs in your request. The limit is 20 URLs. Please reduce the number of URLs and try again.";
    }
    setError(errorMessage);
    setStep('error');
  };

  const handleRestart = () => {
    setParams(null);
    setResults(null);
    setError(null);
    setStep('wizard');
  };

  if (step === 'wizard') {
    return <Wizard onComplete={handleWizardComplete} />;
  }

  if (step === 'loading' && params) {
    return <Loading params={params} onComplete={handleLoadingComplete} onError={handleError} />;
  }

  if (step === 'results' && params && results) {
    return <Results params={params} results={results} onRestart={handleRestart} />;
  }

  if (step === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-neutral-50">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-neutral-900 mb-2">Research Failed</h2>
          <p className="text-neutral-600 mb-6">{error}</p>
          <button 
            onClick={handleRestart}
            className="w-full py-3 px-4 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return null;
}
