import { GoogleGenAI, Type } from "@google/genai";
import { ResearchParams } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const trendSchema = {
  type: Type.OBJECT,
  properties: {
    market_size: {
      type: Type.OBJECT,
      properties: {
        current: { type: Type.STRING },
        historical: { type: Type.STRING },
        tam: { type: Type.STRING, description: "Total Addressable Market" },
        sam: { type: Type.STRING, description: "Serviceable Available Market" },
        som: { type: Type.STRING, description: "Serviceable Obtainable Market" },
        sources: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    },
    growth: {
      type: Type.OBJECT,
      properties: {
        historical_cagr: { type: Type.STRING },
        projected_cagr: { type: Type.STRING },
        confidence: { type: Type.STRING }
      }
    },
    trends: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          trend: { type: Type.STRING },
          description: { type: Type.STRING },
          impact: { type: Type.STRING },
          timeframe: { type: Type.STRING }
        }
      }
    },
    drivers: { type: Type.ARRAY, items: { type: Type.STRING } },
    inhibitors: { type: Type.ARRAY, items: { type: Type.STRING } },
    outlook: { type: Type.STRING }
  }
};

const consumerSchema = {
  type: Type.OBJECT,
  properties: {
    segments: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          size: { type: Type.STRING },
          demographics: { type: Type.STRING },
          psychographics: { type: Type.STRING },
          underserved: { type: Type.BOOLEAN }
        }
      }
    },
    needs: {
      type: Type.OBJECT,
      properties: {
        functional: { type: Type.ARRAY, items: { type: Type.STRING } },
        emotional: { type: Type.ARRAY, items: { type: Type.STRING } },
        social: { type: Type.ARRAY, items: { type: Type.STRING } }
      }
    },
    pain_points: { type: Type.ARRAY, items: { type: Type.STRING } },
    buying_behavior: {
      type: Type.OBJECT,
      properties: {
        decision_process: { type: Type.STRING },
        influencers: { type: Type.STRING },
        channels: { type: Type.STRING },
        price_sensitivity: { type: Type.STRING }
      }
    }
  }
};

const industrySchema = {
  type: Type.OBJECT,
  properties: {
    structure: {
      type: Type.OBJECT,
      properties: {
        type: { type: Type.STRING },
        concentration: { type: Type.STRING },
        maturity: { type: Type.STRING }
      }
    },
    key_players: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          market_share: { type: Type.STRING },
          positioning: { type: Type.STRING },
          recent_moves: { type: Type.STRING }
        }
      }
    },
    value_chain: {
      type: Type.OBJECT,
      properties: {
        upstream: { type: Type.STRING },
        core: { type: Type.STRING },
        downstream: { type: Type.STRING }
      }
    },
    barriers_to_entry: { type: Type.ARRAY, items: { type: Type.STRING } },
    dynamics: {
      type: Type.OBJECT,
      properties: {
        supplier_power: { type: Type.STRING },
        buyer_power: { type: Type.STRING },
        rivalry: { type: Type.STRING },
        threat_substitutes: { type: Type.STRING },
        threat_entrants: { type: Type.STRING }
      }
    }
  }
};

const opportunitySchema = {
  type: Type.OBJECT,
  properties: {
    core_insight: { type: Type.STRING, description: "The core strategic insight or unfair advantage" },
    regulatory_drivers: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          regulation: { type: Type.STRING },
          status: { type: Type.STRING },
          impact: { type: Type.STRING }
        }
      }
    },
    target_verticals: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          rank: { type: Type.NUMBER },
          vertical: { type: Type.STRING },
          ease_of_entry: { type: Type.STRING },
          revenue_potential: { type: Type.STRING },
          urgency: { type: Type.STRING },
          rationale: { type: Type.STRING }
        }
      }
    },
    phased_expansion: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          phase: { type: Type.STRING },
          timeframe: { type: Type.STRING },
          title: { type: Type.STRING },
          details: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      }
    },
    channel_economics: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          channel_type: { type: Type.STRING },
          typical_margin: { type: Type.STRING },
          offer: { type: Type.STRING },
          fit: { type: Type.STRING }
        }
      }
    },
    key_recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING }
        }
      }
    }
  }
};

const extractionSchema = {
  type: Type.OBJECT,
  properties: {
    market: { type: Type.STRING },
    product: { type: Type.STRING },
    geography: { type: Type.STRING },
    questions: { type: Type.STRING }
  }
};

const getPrompt = (role: string, focus: string, params: ResearchParams) => `
You are a ${role} specializing in market research.
Research the following market based on the user's request:
Market/Industry: ${params.market}
Specific Product/Idea: ${params.product || 'N/A'}
Reference Website: ${params.websiteUrl || 'N/A'}
Geography: ${params.geography}
Specific Questions: ${params.questions || 'N/A'}

Your Focus:
${focus}

Provide a comprehensive, data-driven analysis. Use realistic estimates if exact data is unavailable, but state them as estimates.
`;

async function withRetry<T>(fn: () => Promise<T>, retries = 5, delayMs = 5000): Promise<T> {
  try {
    return await fn();
  } catch (error: any) {
    const errorString = error?.message || JSON.stringify(error) || String(error);
    const isRateLimit = errorString.includes('429') || errorString.includes('RESOURCE_EXHAUSTED');
    const isJsonError = errorString.includes('JSON');
    const isRetryWithoutTools = errorString.includes('RETRY_WITHOUT_TOOLS');
    
    if (retries > 0 && (isRateLimit || isJsonError || isRetryWithoutTools)) {
      console.warn(`Error (${isRateLimit ? 'Rate limit' : isJsonError ? 'JSON parse' : 'Tool error'}), retrying in ${delayMs}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delayMs));
      return withRetry(fn, retries - 1, delayMs * 2);
    }
    throw error;
  }
}

function limitUrlsInPrompt(prompt: string, maxUrls = 15): string {
  if (!prompt) return prompt;
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  let urlCount = 0;
  return prompt.replace(urlRegex, (match) => {
    urlCount++;
    if (urlCount > maxUrls) {
      return "[URL removed to respect limits]";
    }
    return match;
  });
}

async function generateAndParse(model: string, prompt: string, schema: any, tools?: any[]) {
  const safePrompt = limitUrlsInPrompt(prompt, 15);
  let currentTools = tools;

  return await withRetry(async () => {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: safePrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: schema,
          temperature: 0.2,
          maxOutputTokens: 8192,
          tools: currentTools,
        }
      });
      
      let text = response.text || "{}";
      // Clean up potential markdown formatting
      text = text.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
      
      return JSON.parse(text);
    } catch (error: any) {
      if (error?.message?.includes('urls to lookup exceeds the limit') && currentTools) {
        console.warn("URL limit exceeded despite regex, disabling urlContext tool and retrying...");
        currentTools = undefined;
        throw new Error("RETRY_WITHOUT_TOOLS");
      }
      throw error;
    }
  });
}

export async function runTrendAnalysis(params: ResearchParams) {
  const prompt = getPrompt("Trend Analyst", "1. Market Size (including TAM, SAM, and SOM)\n2. Growth Trajectory\n3. Trend Identification\n4. Future Outlook\n5. Drivers & Inhibitors", params);
  const tools = params.websiteUrl ? [{ urlContext: {} }] : undefined;
  return generateAndParse("gemini-3-flash-preview", prompt, trendSchema, tools);
}

export async function runConsumerResearch(params: ResearchParams) {
  const prompt = getPrompt("Consumer Researcher", "1. Customer Segments\n2. Demographics\n3. Psychographics\n4. Needs & Pain Points\n5. Buying Behavior", params);
  const tools = params.websiteUrl ? [{ urlContext: {} }] : undefined;
  return generateAndParse("gemini-3-flash-preview", prompt, consumerSchema, tools);
}

export async function runIndustryAnalysis(params: ResearchParams) {
  const prompt = getPrompt("Industry Analyst", "1. Market Structure\n2. Key Players\n3. Value Chain\n4. Barriers to Entry\n5. Industry Dynamics", params);
  const tools = params.websiteUrl ? [{ urlContext: {} }] : undefined;
  return generateAndParse("gemini-3-flash-preview", prompt, industrySchema, tools);
}

export async function runOpportunityFinding(params: ResearchParams) {
  const prompt = getPrompt("Tier 1 Strategy Consultant (e.g. McKinsey, Bain, Revenue Reimagined)", "1. Core Strategic Insight (Unfair Advantage)\n2. Regulatory & Market Drivers (Why Now?)\n3. Ranked Target Verticals (Ease of entry, Revenue potential, Urgency)\n4. 3-Phase Market Entry/Expansion Strategy\n5. Channel Economics & Partnerships\n6. Key Recommendations (What to do first, second, third)", params);
  const tools = params.websiteUrl ? [{ urlContext: {} }] : undefined;
  return generateAndParse("gemini-3-flash-preview", prompt, opportunitySchema, tools);
}

export async function extractResearchParamsFromUrl(url: string): Promise<Partial<ResearchParams>> {
  const prompt = `Analyze the following website URL: ${url}
  Extract the following information to prepopulate a market research tool.
  IMPORTANT: If you cannot find or infer a piece of information, return an empty string "". DO NOT return "Unknown", "N/A", "No URL provided", or any placeholder text.
  1. The broad market or industry.
  2. The specific product or idea.
  3. The geographic focus (if mentioned, otherwise suggest 'Global').
  4. A few specific questions a market researcher should ask about this space.`;
  
  return generateAndParse("gemini-3-flash-preview", prompt, extractionSchema, [{ urlContext: {} }]);
}

