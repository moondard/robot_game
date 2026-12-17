import type { ILeaderboardEntry } from '../../interfaces/Leaderboard';
import { apiRequest } from './client';

export function fetchLeaderboard(limit = 20): Promise<{ entries: ILeaderboardEntry[] }> {
  return apiRequest(`/leaderboard?limit=${limit}`);
}
