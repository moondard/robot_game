import { apiRequest } from './client';

// Строка рейтинга: публичные данные — ник, звёзды, уровни
export interface ILeaderboardEntry {
  rank: number;
  user_id: number;
  nickname: string;
  total_stars: number;
  completed_levels: number;
}

export function fetchLeaderboard(limit = 20): Promise<{ entries: ILeaderboardEntry[] }> {
  return apiRequest(`/leaderboard?limit=${limit}`);
}
