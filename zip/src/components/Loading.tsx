import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, CircleDashed, Loader2 } from 'lucide-react';
import { ResearchParams, AgentResults } from '../types';
import { 
  runTrendAnalysis, 
  runConsumerResearch, 
  runIndustryAnalysis, 
  runOpportunityFinding 
} from '../services/gemini';

interface LoadingProps {
  params: ResearchParams;
  onComplete: (results: AgentResults) => void;
  onError: (error: any) => void;
}

export default function Loading({ params, onComplete, onError }: LoadingProps) {
  const [status, setStatus] = useState({
    trends: 'pending',
    consumers: 'pending',
    industry: 'pending',
    opportunities: 'pending'
  });

  useEffect(() => {
    let isMounted = true;
    const results: AgentResults = {};

    const runAgents = async () => {
      try {
        if (isMounted) setStatus(s => ({ ...s, trends: 'loading' }));
        results.trends = await runTrendAnalysis(params);
        if (isMounted) setStatus(s => ({ ...s, trends: 'done' }));

        if (isMounted) setStatus(s => ({ ...s, consumers: 'loading' }));
        results.consumers = await runConsumerResearch(params);
        if (isMounted) setStatus(s => ({ ...s, consumers: 'done' }));

        if (isMounted) setStatus(s => ({ ...s, industry: 'loading' }));
        results.industry = await runIndustryAnalysis(params);
        if (isMounted) setStatus(s => ({ ...s, industry: 'done' }));

        if (isMounted) setStatus(s => ({ ...s, opportunities: 'loading' }));
        results.opportunities = await runOpportunityFinding(params);
        if (isMounted) setStatus(s => ({ ...s, opportunities: 'done' }));
        
        if (isMounted) {
          // Add a small delay so the user sees all green checks
          setTimeout(() => {
            onComplete(results);
          }, 1000);
        }
      } catch (error) {
        if (isMounted) onError(error);
      }
    };

    runAgents();

    return () => {
      isMounted = false;
    };
  }, [params, onComplete, onError]);

  const agents = [
    { id: 'trends', name: 'Trend Analyst', desc: 'Analyzing market size & growth' },
    { id: 'consumers', name: 'Consumer Researcher', desc: 'Identifying segments & needs' },
    { id: 'industry', name: 'Industry Analyst', desc: 'Mapping competitive landscape' },
    { id: 'opportunities', name: 'Opportunity Finder', desc: 'Finding gaps & entry points' }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-neutral-50">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 mb-4">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
          <h2 className="text-2xl font-bold text-neutral-900">Researching Market</h2>
          <p className="text-neutral-500 mt-2">Deploying specialized agents...</p>
        </div>

        <div className="space-y-4">
          {agents.map(agent => {
            const state = status[agent.id as keyof typeof status];
            return (
              <div key={agent.id} className="flex items-center p-4 rounded-xl border border-neutral-100 bg-neutral-50/50">
                <div className="mr-4">
                  {state === 'pending' && <CircleDashed className="w-6 h-6 text-neutral-300" />}
                  {state === 'loading' && <Loader2 className="w-6 h-6 text-indigo-600 animate-spin" />}
                  {state === 'done' && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                    </motion.div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold text-neutral-900">{agent.name}</h3>
                  <p className="text-sm text-neutral-500">{agent.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
