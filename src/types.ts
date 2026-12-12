export type PriorityOption = 'Value Terbaik' | 'Paling Murah' | 'Paling Awet';

export type SortOption = 'recommended' | 'score' | 'price';

export interface ProductRecommendation {
  name: string;
  price_range: string;
  price_numeric: number;
  best_for: string;
  value_score: number;
  pros: string[];
  red_flags: string[];
  search_keyword: string;
  is_winner: boolean;
  is_cheapest: boolean;
}

export interface ProductAnalysisResponse {
  query_understood: string;
  winner_name: string;
  winner_reason: string;
  smart_buying_tips: string[];
  suggested_followups?: string[];
  products: ProductRecommendation[];
}

export interface FollowUpItem {
  id: string;
  question: string;
  answer: string;
  recommended_product?: string;
}

export interface QuickPreset {
  label: string;
  query: string;
  budget?: string;
  priority?: PriorityOption;
}
