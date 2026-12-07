"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { IMatchData } from "../interfaces";

export const matchesQueryKey = ["matches"] as const;

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body?.message ?? `Fehler ${response.status}`);
  }
  return body as T;
}

export function useMatchData() {
  return useQuery({
    queryKey: matchesQueryKey,
    queryFn: () => request<IMatchData[]>("/api/matches"),
  });
}

export function usePlayers() {
  return useQuery({
    queryKey: matchesQueryKey,
    queryFn: () => request<IMatchData[]>("/api/matches"),
    select: (data) =>
      Array.from(
        new Set(data.flatMap((m) => [m.player1.name, m.player2.name]))
      ).sort((a, b) => a.localeCompare(b, "de")),
  });
}

export interface NewMatch {
  player1: string;
  player2: string;
  score1: number;
  score2: number;
  comment: string;
}

export function useSaveMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (match: NewMatch) =>
      request<{ message: string }>("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(match),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: matchesQueryKey }),
  });
}
