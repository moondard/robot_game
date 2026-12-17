export type AchievementMetric =
    | 'levelsCompleted'
    | 'totalStars'
    | 'coinsEarned'
    | 'perfectLevels'
    | 'upgradesOwned'
    | 'hintsUsed';

export interface IAchievementCondition {
    metric: AchievementMetric;
    target: number;
}

export interface IAchievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    condition: IAchievementCondition;
}

// Готовая карточка для UI: определение + текущий прогресс
export interface IAchievementView {
    achievement: IAchievement;
    current: number;
    target: number;
    unlocked: boolean;
    progress: number;
    remaining: number;
}
