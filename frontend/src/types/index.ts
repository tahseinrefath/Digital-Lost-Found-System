export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string | null;
}

export interface Item {
  id: number;
  user_id: number;
  reporter_name: string | null;
  item_name: string;
  category: string;
  location: string;
  lost_date?: string | null;
  found_date?: string | null;
  description: string | null;
  image: string | null;
  image_url: string | null;
  phone: string;
  status: "lost" | "found" | "matched" | "claimed";
  created_at: string | null;
}

export interface SmartMatch {
  lost_item: Item | null;
  found_item: Item | null;
  similarity: number;
  match_level: "high" | "medium" | "low";
  match_label: string;
}

export interface I18nPayload {
  language: string;
  direction: "ltr" | "rtl";
  languages: Record<string, string>;
  translations: Record<string, string>;
}

export interface HomePayload {
  lost_items: Item[];
  found_items: Item[];
  smart_matches: SmartMatch[];
}

export interface DashboardPayload {
  user: User;
  lost_items: Item[];
  found_items: Item[];
}
