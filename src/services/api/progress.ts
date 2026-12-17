import type {
  ICompleteResponse,
  IHintResponse,
  IPurchaseResponse,
  IServerProgress,
} from '../../interfaces/Progress';
import { apiRequest } from './client';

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

// Открыть подсказку уровня: сервер списывает 1 из инвентаря
export function openHintRequest(levelId: number): Promise<IHintResponse> {
  return apiRequest(`/levels/${levelId}/hint`, { method: 'POST' });
}
