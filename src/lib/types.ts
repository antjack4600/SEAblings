/**
 * types.ts — shared domain types for SEAblings Only.
 * Responsibility: define the wire/database shapes for posts, users, comments,
 * suggestions and roles used across server and client code.
 * Exported API: PostTranslation, Post, User, Role, ROLE_BY_RANK, Comment, Suggestion.
 * Invariants: poll data and authored translations are JSON in the DB but parsed into
 * arrays/records on Post; ROLE_BY_RANK gives roles a comparable ordering.
 */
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
  author_uid?: string | null;
  hidden?: number;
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
// Numeric rank lets callers compare roles (admin > creator > user) with a simple
// >= check instead of scattered role-specific conditionals.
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
