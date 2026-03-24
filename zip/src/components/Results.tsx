import React from 'react';
import { AgentResults, ResearchParams } from '../types';
import { 
  TrendingUp, 
  Users, 
  Building2, 
  Lightbulb, 
  RefreshCw,
  AlertCircle
} from 'lucide-react';

interface ResultsProps {
  params: ResearchParams;
  results: AgentResults;
  onRestart: () => void;
}

export default function Results({ params, results, onRestart }: ResultsProps) {
  const { trends, consumers, industry, opportunities } = results;

  return (
    <div className="min-h-screen bg-neutral-50 p-4 md:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-sm p-8 border border-neutral-100 flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900 mb-2">
              Market Research Report
            </h1>
            <div className="flex flex-wrap gap-4 text-sm text-neutral-500">
              <span className="bg-neutral-100 px-3 py-1 rounded-full">
                <span className="font-semibold text-neutral-700">Market:</span> {params.market}
              </span>
              {params.product && (
                <span className="bg-neutral-100 px-3 py-1 rounded-full">
                  <span className="font-semibold text-neutral-700">Product:</span> {params.product}
                </span>
              )}
              <span className="bg-neutral-100 px-3 py-1 rounded-full">
                <span className="font-semibold text-neutral-700">Geography:</span> {params.geography}
              </span>
            </div>
          </div>
          <button 
            onClick={onRestart}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-neutral-200 text-neutral-600 rounded-xl hover:bg-neutral-50 transition-colors font-medium"
          >
            <RefreshCw className="w-4 h-4" /> New Research
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Trend Analysis */}
          <section className="bg-white rounded-2xl shadow-sm p-8 border border-neutral-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-neutral-900">Market Trends</h2>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100">
                  <div className="text-sm text-neutral-500 mb-1">Total Addressable Market (TAM)</div>
                  <div className="text-xl font-bold text-neutral-900">{trends?.market_size?.tam || trends?.market_size?.current || 'N/A'}</div>
                </div>
                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100">
                  <div className="text-sm text-neutral-500 mb-1">Projected CAGR</div>
                  <div className="text-xl font-bold text-neutral-900">{trends?.growth?.projected_cagr || 'N/A'}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100">
                  <div className="text-sm text-neutral-500 mb-1">Serviceable Available Market (SAM)</div>
                  <div className="text-xl font-bold text-neutral-900">{trends?.market_size?.sam || 'N/A'}</div>
                </div>
                <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100">
                  <div className="text-sm text-neutral-500 mb-1">Serviceable Obtainable Market (SOM)</div>
                  <div className="text-xl font-bold text-neutral-900">{trends?.market_size?.som || 'N/A'}</div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-neutral-900 mb-3">Key Trends</h3>
                <ul className="space-y-3">
                  {trends?.trends?.map((t: any, i: number) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className="mt-1 w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                      <div>
                        <span className="font-medium text-neutral-900">{t.trend}: </span>
                        <span className="text-neutral-600">{t.description}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Consumer Research */}
          <section className="bg-white rounded-2xl shadow-sm p-8 border border-neutral-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                <Users className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-neutral-900">Consumer Insights</h2>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-neutral-900 mb-3">Key Segments</h3>
                <div className="space-y-3">
                  {consumers?.segments?.map((s: any, i: number) => (
                    <div key={i} className="bg-neutral-50 p-4 rounded-xl border border-neutral-100">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-neutral-900">{s.name}</span>
                        <span className="text-sm font-medium text-purple-600 bg-purple-50 px-2 py-1 rounded-md">{s.size}</span>
                      </div>
                      <p className="text-sm text-neutral-600">{s.demographics}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-neutral-900 mb-3">Pain Points</h3>
                <ul className="space-y-2">
                  {consumers?.pain_points?.map((p: string, i: number) => (
                    <li key={i} className="flex items-center gap-2 text-neutral-600">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0" /> {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Industry Analysis */}
          <section className="bg-white rounded-2xl shadow-sm p-8 border border-neutral-100">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <Building2 className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-neutral-900">Industry Landscape</h2>
            </div>
            
            <div className="space-y-6">
              <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100">
                <div className="text-sm text-neutral-500 mb-1">Market Structure</div>
                <div className="font-medium text-neutral-900">{industry?.structure?.type} ({industry?.structure?.maturity})</div>
              </div>

              <div>
                <h3 className="font-semibold text-neutral-900 mb-3">Key Players</h3>
                <div className="space-y-3">
                  {industry?.key_players?.map((p: any, i: number) => (
                    <div key={i} className="flex justify-between items-center border-b border-neutral-100 last:border-0 pb-3 last:pb-0">
                      <div>
                        <div className="font-medium text-neutral-900">{p.name}</div>
                        <div className="text-sm text-neutral-500">{p.positioning}</div>
                      </div>
                      <div className="text-emerald-600 font-semibold">{p.market_share}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Market Expansion & GTM Strategy */}
          <section className="bg-slate-900 rounded-2xl shadow-sm p-8 border border-slate-800 lg:col-span-2 text-white">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl">
                <Lightbulb className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-white">Market Expansion Strategy</h2>
            </div>

            {/* Core Insight */}
            <div className="mb-10">
              <h3 className="text-blue-400 font-semibold mb-3 uppercase tracking-wider text-sm">The Core Insight</h3>
              <p className="text-2xl font-light leading-relaxed">{opportunities?.core_insight}</p>
            </div>

            {/* Regulatory Drivers */}
            <div className="mb-10">
              <h3 className="text-blue-400 font-semibold mb-4 uppercase tracking-wider text-sm">Market & Regulatory Drivers: Why Now</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {opportunities?.regulatory_drivers?.map((driver: any, i: number) => (
                  <div key={i} className="bg-slate-800/50 p-5 rounded-xl border border-slate-700">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-bold text-lg">{driver.regulation}</span>
                      <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-xs font-bold rounded">{driver.status}</span>
                    </div>
                    <p className="text-slate-300 text-sm">{driver.impact}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Target Verticals */}
            <div className="mb-10 overflow-x-auto">
              <h3 className="text-blue-400 font-semibold mb-4 uppercase tracking-wider text-sm">Recommended Verticals</h3>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 text-sm">
                    <th className="pb-3 pr-4 font-medium">Rank</th>
                    <th className="pb-3 pr-4 font-medium">Vertical</th>
                    <th className="pb-3 pr-4 font-medium">Ease of Entry</th>
                    <th className="pb-3 pr-4 font-medium">Revenue Potential</th>
                    <th className="pb-3 pr-4 font-medium">Urgency</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {opportunities?.target_verticals?.map((v: any, i: number) => (
                    <tr key={i} className="border-b border-slate-800/50">
                      <td className="py-4 pr-4 font-bold text-blue-400">#{v.rank}</td>
                      <td className="py-4 pr-4 font-semibold">{v.vertical}</td>
                      <td className="py-4 pr-4 text-slate-300">{v.ease_of_entry}</td>
                      <td className="py-4 pr-4 text-slate-300">{v.revenue_potential}</td>
                      <td className="py-4 pr-4 text-slate-300">{v.urgency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Phased Expansion */}
            <div className="mb-10">
              <h3 className="text-blue-400 font-semibold mb-4 uppercase tracking-wider text-sm">Phased Strategy</h3>
              <div className="space-y-4">
                {opportunities?.phased_expansion?.map((phase: any, i: number) => (
                  <div key={i} className="flex flex-col md:flex-row gap-4 bg-slate-800/30 p-5 rounded-xl border-l-4 border-blue-500">
                    <div className="md:w-1/3 shrink-0">
                      <div className="text-blue-400 font-bold mb-1">{phase.phase}</div>
                      <div className="text-xl font-semibold mb-1">{phase.title}</div>
                      <div className="text-slate-400 text-sm">{phase.timeframe}</div>
                    </div>
                    <div className="md:w-2/3">
                      <ul className="space-y-2">
                        {phase.details?.map((detail: string, j: number) => (
                          <li key={j} className="flex items-start gap-2 text-slate-300 text-sm">
                            <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Channel Economics */}
            <div className="mb-10 overflow-x-auto">
              <h3 className="text-blue-400 font-semibold mb-4 uppercase tracking-wider text-sm">Channel Economics</h3>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-700 text-slate-400 text-sm">
                    <th className="pb-3 pr-4 font-medium">Channel Type</th>
                    <th className="pb-3 pr-4 font-medium">Typical Margin</th>
                    <th className="pb-3 pr-4 font-medium">Suggested Offer</th>
                    <th className="pb-3 pr-4 font-medium">Fit</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {opportunities?.channel_economics?.map((c: any, i: number) => (
                    <tr key={i} className="border-b border-slate-800/50">
                      <td className="py-4 pr-4 font-semibold">{c.channel_type}</td>
                      <td className="py-4 pr-4 text-slate-300">{c.typical_margin}</td>
                      <td className="py-4 pr-4 text-slate-300">{c.offer}</td>
                      <td className="py-4 pr-4 text-slate-300">{c.fit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Key Recommendations */}
            <div>
              <h3 className="text-blue-400 font-semibold mb-4 uppercase tracking-wider text-sm">Key Recommendations</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {opportunities?.key_recommendations?.map((rec: any, i: number) => (
                  <div key={i} className="bg-blue-600 text-white p-6 rounded-xl">
                    <div className="text-blue-300 font-bold text-xl mb-2">0{i + 1}</div>
                    <h4 className="font-bold text-lg mb-2">{rec.title}</h4>
                    <p className="text-blue-100 text-sm leading-relaxed">{rec.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
