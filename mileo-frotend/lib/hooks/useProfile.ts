"use client";

import useSWR from "swr";
import { fetcher } from "../swr";
import { apiFetch } from "../api";
import type { AuthedProfile } from "../types/api";

export function useProfile() {
  const { data, error, isLoading, mutate } = useSWR<AuthedProfile>(
    "/auth/me",
    fetcher,
  );
  return { profile: data, error, isLoading, mutate };
}

export interface UpdateProfileInput {
  display_name?: string;
  bio?: string;
  home_city?: string;
  home_state_id?: number;
  vehicle_types?: string[];
  avatar_url?: string;
}

export async function updateProfile(input: UpdateProfileInput) {
  return apiFetch<AuthedProfile>("/profile/me", {
    method: "PUT",
    body: JSON.stringify(input),
  });
}
