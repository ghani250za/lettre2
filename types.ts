export interface AnalysisData {
  description: string;
  role: string;
  usage: string;
  arabicContent: string;
}

export interface TextSegment {
  id: string;
  text: string;
  isInteractive: boolean;
  category?: 'standard' | 'variable'; // 'standard' = Reusable structure, 'variable' = Specific content
  label?: string; 
  alternatives?: string[]; 
  analysis?: AnalysisData; 
}

export interface SuggestionResponse {
  alternatives: string[];
  explanation: string;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}