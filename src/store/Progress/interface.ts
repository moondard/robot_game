import type { ILevelProgress } from '../../interfaces/Level';

// Результат покупки товара в магазине
export type PurchaseResult =
    | { ok: true }
    | {
        ok: false;
        reason: 'unknown-item' | 'insufficient-coins' | 'already-owned' | 'failed';
    };

// Результат использования подсказки
export type HintUseResult = { ok: true } | { ok: false; reason: 'no-hints' | 'failed' };

// Итог победы: звёзды и монеты начисляет сервер
export interface ICompleteResult {
    stars: number;
    previousStars: number;
    isFirst: boolean;
    improved: boolean;
    coinsAwarded: number;
}

// Состояние загрузки прогресса с сервера
export type ProgressStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface IProgressStore {
    levels: ILevelProgress[];
    coins: number;
    // Накопительно заработанные монеты за всё время: не уменьшается при тратах
    coinsEarned: number;
    // Купленные улучшения: id -> купленный уровень (отсутствует — не куплено)
    upgrades: Record<string, number>;
    // Запас расходников: id -> количество
    inventory: Record<string, number>;
    // Уровни, для которых открыта подсказка, и всего потрачено подсказок
    hintLevels: number[];
    hintsUsed: number;

    status: ProgressStatus;
    error: string | null;

    // Загрузить прогресс с сервера (после входа) и сбросить (после выхода)
    load: () => Promise<void>;
    reset: () => void;

    // Победа на уровне: сервер сам считает монеты и разблокировку
    completeLevel: (id: number, stars: number, blockCount: number) => Promise<ICompleteResult>;
    purchase: (itemId: string) => Promise<PurchaseResult>;
    // Открыть подсказку уровня: списывает 1 из инвентаря на сервере
    openHint: (levelId: number) => Promise<HintUseResult>;
}
