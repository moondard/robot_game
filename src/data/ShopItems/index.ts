import type { IShopItem } from '../../interfaces/ShopItem';

/*
Четыре улучшения: помощь в прохождении и ускорение.
Цены рассчитаны на заработок ~20 монет за уровень при 25 уровнях.
Эффекты декларативные — их читает стор при покупке,
а подключение в игре (интерпретатор, след, скорость) будет отдельно.
*/
export const SHOP_ITEMS: IShopItem[] = [
    {
        id: 'shock-absorber',
        name: 'Амортизатор',
        description: 'Первое столкновение со стеной за запуск не завершает программу',
        icon: '🛡️',
        price: 120,
        category: 'upgrade',
        maxLevel: 1,
        effect: { type: 'wallInsurance' },
    },
    {
        id: 'hint-pack',
        name: 'Набор подсказок',
        description: '3 подсказки для уровней. Использовать можно будет в игре',
        icon: '💡',
        price: 50,
        category: 'consumable',
        effect: { type: 'hint', packSize: 3 },
    },
    {
        id: 'robot-trail',
        name: 'След робота',
        description: 'Подсвечивает клетки, по которым робот уже проходил',
        icon: '👣',
        price: 80,
        category: 'upgrade',
        maxLevel: 1,
        effect: { type: 'trail' },
    },
    {
        id: 'turbo',
        name: 'Турбо-робот',
        description: 'Проигрывание шагов ускоряется в 2 раза',
        icon: '⚡',
        price: 100,
        category: 'upgrade',
        maxLevel: 1,
        effect: { type: 'playbackSpeed', multiplier: 2 },
    },
];
