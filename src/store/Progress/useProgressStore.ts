import { create } from 'zustand';

import { LEVELS } from '../../data/Levels';
import { ApiError } from '../../services/api/client';
import {
    completeLevelRequest,
    fetchProgress,
    openHintRequest,
    purchaseRequest,
} from '../../services/api/progress';
import type { IServerProgress } from '../../interfaces/Progress';

import type { IProgressStore } from './interface';

// Старый локальный прогресс больше не используется: источник истины — сервер
localStorage.removeItem('robot-game-progress');

function createEmptyState() {
    return {
        levels: [],
        coins: 0,
        coinsEarned: 0,
        upgrades: {},
        inventory: {},
        hintLevels: [],
        hintsUsed: 0,
    };
}

/*
Сервер отдаёт звёзды по пройденным уровням.
Статус уровня выводим из порядка LEVELS: пройден -> доступен -> заблокирован.
*/
function buildLevels(progress: IServerProgress): IProgressStore['levels'] {
    const starsById = new Map(progress.levels.map((level) => [level.level_id, level.stars]));

    let previousCompleted = true;
    return LEVELS.map((level) => {
        const stars = starsById.get(level.id) ?? 0;
        const completed = stars > 0;
        const status = completed
            ? 'completed' as const
            : previousCompleted ? 'available' as const : 'locked' as const;
        previousCompleted = completed;

        return {
            id: level.id,
            name: level.name,
            chapter: level.chapter,
            status,
            stars,
        };
    });
}

function applyProgress(progress: IServerProgress): Partial<IProgressStore> {
    return {
        levels: buildLevels(progress),
        coins: progress.coins,
        coinsEarned: progress.coins_earned,
        upgrades: progress.upgrades,
        inventory: progress.inventory,
        hintLevels: progress.hint_levels,
        hintsUsed: progress.hints_used,
    };
}

// Коды ошибок сервера -> причины для UI магазина
const PURCHASE_REASONS: Record<string, 'unknown-item' | 'insufficient-coins' | 'already-owned'> = {
    UNKNOWN_ITEM: 'unknown-item',
    INSUFFICIENT_COINS: 'insufficient-coins',
    ALREADY_OWNED: 'already-owned',
};

/*
Zustand-стор прогресса: кэш серверных данных.
Прогресс живёт на сервере — после входа вызывается load(), после выхода reset().
*/
export const useProgressStore = create<IProgressStore>()((set, get) => ({
    ...createEmptyState(),
    status: 'idle',
    error: null,

    load: async () => {
        // Защита от параллельных загрузок (двойной вызов в StrictMode)
        if (get().status === 'loading') return;
        set({ status: 'loading', error: null });
        try {
            const progress = await fetchProgress();
            set({ ...applyProgress(progress), status: 'ready', error: null });
        } catch (error) {
            set({
                status: 'error',
                error: error instanceof Error ? error.message : 'Не удалось загрузить прогресс',
            });
        }
    },

    reset: () => {
        set({ ...createEmptyState(), status: 'idle', error: null });
    },

    completeLevel: async (id, stars, blockCount) => {
        const response = await completeLevelRequest(id, stars, blockCount);
        set({ ...applyProgress(response.progress) });

        const result = response.result;
        return {
            stars: result.stars,
            previousStars: result.previous_stars,
            isFirst: result.is_first,
            improved: result.improved,
            coinsAwarded: result.coins_awarded,
        };
    },

    purchase: async (itemId) => {
        try {
            const response = await purchaseRequest(itemId);
            set({ ...applyProgress(response.progress) });
            return { ok: true };
        } catch (error) {
            if (error instanceof ApiError) {
                const reason = PURCHASE_REASONS[error.code];
                if (reason) return { ok: false, reason };
            }
            return { ok: false, reason: 'failed' };
        }
    },

    openHint: async (levelId) => {
        try {
            const response = await openHintRequest(levelId);
            set({ ...applyProgress(response.progress) });
            return { ok: true };
        } catch (error) {
            if (error instanceof ApiError && error.code === 'NO_HINTS') {
                return { ok: false, reason: 'no-hints' };
            }
            return { ok: false, reason: 'failed' };
        }
    },
}));
