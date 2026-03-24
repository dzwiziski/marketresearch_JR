export interface ResearchParams {
  market: string;
  product: string;
  websiteUrl: string;
  geography: string;
  questions: string;
}

export interface AgentResults {
  trends?: any;
  consumers?: any;
  industry?: any;
  opportunities?: any;
}
