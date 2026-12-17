import { useMemo } from 'react';

import { ACHIEVEMENTS } from '../../data/Achievements';

import type { AchievementMetric, IAchievementView } from '../../interfaces/Achievement';
import type { ILevelProgress } from '../../interfaces/Level';
import { useProgressStore } from '../../store/Progress/useProgressStore';

export interface IProgressMetrics {
    levelsCompleted: number;
    totalStars: number;
    coinsEarned: number;
    perfectLevels: number;
    upgradesOwned: number;
    hintsUsed: number;
}

// Метрики прогресса из стора: уровни и звёзды вычисляются, монеты накопительные
export function getProgressMetrics(
    levels: ILevelProgress[],
    coinsEarned: number,
    upgrades: Record<string, number>,
    hintsUsed: number,
): IProgressMetrics {
    return {
        levelsCompleted: levels.filter((lvl) => lvl.status === 'completed').length,
        totalStars: levels.reduce((sum, lvl) => sum + lvl.stars, 0),
        coinsEarned,
        perfectLevels: levels.filter((lvl) => lvl.status === 'completed' && lvl.stars === 3).length,
        upgradesOwned: Object.values(upgrades).filter((level) => level > 0).length,
        hintsUsed,
    };
}

function getMetricValue(metrics: IProgressMetrics, metric: AchievementMetric): number {
    return metrics[metric];
}

// Подпись прогресса на карточке: единицы зависят от метрики
function getProgressLabel(metric: AchievementMetric, current: number, target: number): string {
    switch (metric) {
        case 'levelsCompleted':
            return `Уровни: ${current} / ${target}`;
        case 'totalStars':
            return `Звёзды: ${current} / ${target}`;
        case 'coinsEarned':
            return `Заработано: ${current} / ${target}`;
        case 'perfectLevels':
            return `Уровни на 3★: ${current} / ${target}`;
        case 'upgradesOwned':
            return `Улучшения: ${current} / ${target}`;
        case 'hintsUsed':
            return `Подсказки: ${current} / ${target}`;
    }
}

// Чистая сборка view-моделей: определения + метрики, без обращений к стору
export function buildAchievementViews(
    levels: ILevelProgress[],
    coinsEarned: number,
    upgrades: Record<string, number>,
    hintsUsed: number,
): IAchievementView[] {
    const metrics = getProgressMetrics(levels, coinsEarned, upgrades, hintsUsed);

    return ACHIEVEMENTS.map((achievement) => {
        const current = getMetricValue(metrics, achievement.condition.metric);
        const { target } = achievement.condition;

        return {
            achievement,
            current,
            target,
            unlocked: current >= target,
            progress: Math.min(current / target, 1),
            remaining: Math.max(target - current, 0),
        };
    });
}

// Хук экрана достижений: перевычисляется при изменении уровней, монет и покупок
export function useAchievementViews(): IAchievementView[] {
    const levels = useProgressStore((state) => state.levels);
    const coinsEarned = useProgressStore((state) => state.coinsEarned);
    const upgrades = useProgressStore((state) => state.upgrades);
    const hintsUsed = useProgressStore((state) => state.hintsUsed);

    return useMemo(
        () => buildAchievementViews(levels, coinsEarned, upgrades, hintsUsed),
        [levels, coinsEarned, upgrades, hintsUsed],
    );
}

export function getProgressLabelForView(view: IAchievementView): string {
    return getProgressLabel(view.achievement.condition.metric, view.current, view.target);
}
