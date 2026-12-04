import type { IAchievement } from '../../interfaces/Achievement';

/*
Четыре достижения на основе прогресса: уровни, звёзды, накопительные монеты.
Порядок в массиве — от раннего к позднему, в нём же выводится список.
Условия декларативные: { metric, target } — без функций, чтобы можно было
проверять в тестах и позже считать на backend.
*/
export const ACHIEVEMENTS: IAchievement[] = [
    {
        id: 'first-run',
        name: 'Первый запуск',
        description: 'Пройти первый уровень',
        icon: '🚀',
        condition: { metric: 'levelsCompleted', target: 1 },
    },
    {
        id: 'gold-reserve',
        name: 'Золотой запас',
        description: 'Заработать 150 монет',
        icon: '🪙',
        condition: { metric: 'coinsEarned', target: 150 },
    },
    {
        id: 'star-engineer',
        name: 'Звёздный инженер',
        description: 'Собрать 30 звёзд',
        icon: '⭐',
        condition: { metric: 'totalStars', target: 30 },
    },
    {
        id: 'ten-levels',
        name: 'Опытный программист',
        description: 'Пройти 10 уровней',
        icon: '🤖',
        condition: { metric: 'levelsCompleted', target: 10 },
    },
];
