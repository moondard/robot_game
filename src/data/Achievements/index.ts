import type { IAchievement } from '../../interfaces/Achievement';

/*
Двенадцать достижений на основе серверного прогресса.
Метрики: уровни, звёзды, заработанные монеты, идеальные уровни (3★),
купленные улучшения и открытые подсказки. Все метрики монотонны —
достижение не может «разблокироваться обратно».
Порядок в массиве — от раннего к позднему, в нём же выводится список.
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
        id: 'first-perfect',
        name: 'Первый идеал',
        description: 'Пройти уровень на 3 звезды',
        icon: '🏅',
        condition: { metric: 'perfectLevels', target: 1 },
    },
    {
        id: 'first-upgrade',
        name: 'Первое улучшение',
        description: 'Купить любое улучшение',
        icon: '🛡️',
        condition: { metric: 'upgradesOwned', target: 1 },
    },
    {
        id: 'gold-reserve',
        name: 'Золотой запас',
        description: 'Заработать 150 монет',
        icon: '🪙',
        condition: { metric: 'coinsEarned', target: 150 },
    },
    {
        id: 'curious',
        name: 'Любознательный',
        description: 'Открыть 5 подсказок',
        icon: '💡',
        condition: { metric: 'hintsUsed', target: 5 },
    },
    {
        id: 'ten-levels',
        name: 'Опытный программист',
        description: 'Пройти 10 уровней',
        icon: '🤖',
        condition: { metric: 'levelsCompleted', target: 10 },
    },
    {
        id: 'star-engineer',
        name: 'Звёздный инженер',
        description: 'Собрать 30 звёзд',
        icon: '⭐',
        condition: { metric: 'totalStars', target: 30 },
    },
    {
        id: 'perfectionist',
        name: 'Перфекционист',
        description: 'Пройти 10 уровней на 3 звезды',
        icon: '🏆',
        condition: { metric: 'perfectLevels', target: 10 },
    },
    {
        id: 'full-arsenal',
        name: 'Полный арсенал',
        description: 'Купить оба постоянных улучшения',
        icon: '🧰',
        condition: { metric: 'upgradesOwned', target: 2 },
    },
    {
        id: 'graduate',
        name: 'Выпускник',
        description: 'Пройти все 25 уровней',
        icon: '🎓',
        condition: { metric: 'levelsCompleted', target: 25 },
    },
    {
        id: 'tycoon',
        name: 'Магнат',
        description: 'Заработать 600 монет',
        icon: '💰',
        condition: { metric: 'coinsEarned', target: 600 },
    },
    {
        id: 'legend',
        name: 'Легенда',
        description: 'Собрать 75 звёзд',
        icon: '🌟',
        condition: { metric: 'totalStars', target: 75 },
    },
];
