"use client";

// Compatibility shim. The prompt asked for an axios instance using
// localStorage.mileo_token. The app already uses Supabase Auth + apiFetch,
// so this file re-exports the existing primitives so prompt-spec imports
// don't break. Use these in new code:
//   - api(path)           — GET request
//   - apiFetch<T>(path)   — full request with method/body
export { apiFetch as api } from "./api";
export { apiFetch } from "./api";
export { fetcher } from "./swr";
