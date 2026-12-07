import { apiRequest } from './client';

// Прогресс уровня так, как его хранит сервер
export interface IServerLevelProgress {
  level_id: number;
  stars: number;
  best_blocks: number | null;
}

// Полный снимок прогресса с сервера (backend/app/services/progress.py)
export interface IServerProgress {
  levels: IServerLevelProgress[];
  coins: number;
  coins_earned: number;
  upgrades: Record<string, number>;
  inventory: Record<string, number>;
  total_stars: number;
  completed_levels: number;
}

// Итог победы: монеты считает сервер
export interface IServerCompleteResult {
  stars: number;
  previous_stars: number;
  is_first: boolean;
  improved: boolean;
  coins_awarded: number;
}

export interface ICompleteResponse {
  result: IServerCompleteResult;
  progress: IServerProgress;
}

export interface IPurchaseResponse {
  item_id: string;
  progress: IServerProgress;
}

export function fetchProgress(): Promise<IServerProgress> {
  return apiRequest('/progress');
}

export function completeLevelRequest(
  levelId: number,
  stars: number,
  blockCount: number,
): Promise<ICompleteResponse> {
  return apiRequest(`/levels/${levelId}/complete`, {
    method: 'POST',
    body: { stars, block_count: blockCount },
  });
}

export function purchaseRequest(itemId: string): Promise<IPurchaseResponse> {
  return apiRequest('/shop/purchase', { method: 'POST', body: { item_id: itemId } });
}
