import type { ILevelProgress } from '../../interfaces/Level';

// Результат покупки товара в магазине
export type PurchaseResult =
    | { ok: true }
    | { ok: false; reason: 'unknown-item' | 'insufficient-coins' | 'already-owned' };

// Результат отметки уровня пройденным: для начисления монет
export interface ICompleteResult {
    isFirst: boolean;
    improved: boolean;
    previousStars: number;
}

export interface IProgressStore {
    levels: ILevelProgress[];
    coins: number;
    // Накопительно заработанные монеты за всё время: не уменьшается при тратах
    coinsEarned: number;
    // Купленные улучшения: id -> купленный уровень (отсутствует — не куплено)
    upgrades: Record<string, number>;
    // Запас расходников: id -> количество
    inventory: Record<string, number>;

    actions: {
        completeLevel: (id: number, stars: number) => ICompleteResult;
        addCoins: (amount: number) => void;
        purchase: (itemId: string) => PurchaseResult;
    };
}
