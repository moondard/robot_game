/*
Прогресс уровня так, как его хранит сервер (backend/app/services/progress.py).
Поля snake_case — это транспортный формат API, домен фронтенда описан
в store/Progress и interfaces/Level.
*/
export interface IServerLevelProgress {
    level_id: number;
    stars: number;
    best_blocks: number | null;
}

// Полный снимок прогресса с сервера
export interface IServerProgress {
    levels: IServerLevelProgress[];
    coins: number;
    coins_earned: number;
    upgrades: Record<string, number>;
    inventory: Record<string, number>;
    // Уровни, для которых открыта подсказка, и всего потрачено подсказок
    hint_levels: number[];
    hints_used: number;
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

// Использование подсказки: сервер возвращает обновлённый прогресс
export interface IHintResponse {
    progress: IServerProgress;
}
