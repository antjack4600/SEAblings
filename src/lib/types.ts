// Shared types for SEAblings Word (southeastasiaanthony — ASEAN News Feed App)
export interface PostTranslation {
  title: string;
  summary: string;
}

export interface Post {
  id: number;
  language_code: string;
  country_code: string;
  kind: "text" | "video" | "poll"; // future: "ad"
  title: string | null;
  body: string | null;
  media_url: string | null;
  summary: string | null;
  created_at: string;
  // Poll data (kind === "poll"): option labels + votes per option index (stringified index -> uids)
  poll_options?: string[];
  poll_votes?: Record<string, string[]>;
  // JSON-encoded authored translations, keyed by language code.
  translations?: string | Record<string, PostTranslation> | null;
  originalLanguage?: string;
}

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export type Role = "admin" | "creator" | "user";
export const ROLE_BY_RANK: Record<Role, number> = { admin: 2, creator: 1, user: 0 };

export interface Comment {
  id: number;
  post_id: number;
  user_id: string | null;
  body: string;
  created_at: string;
}

export interface Suggestion {
  id: number;
  title: string | null;
  summary: string | null;
  kind: "topic" | "video" | "event" | "story" | "poll" | null;
  country_code: string | null;
  tags: string | null;
  status: string;
  created_at: string;
}
