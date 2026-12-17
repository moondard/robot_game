import type { IShopItem } from '../../interfaces/ShopItem';

/*
Три товара: два постоянных улучшения и расходник-подсказки.
Экономика: 10 монет за звезду, +10 за каждую собранную монету уровня;
максимум за игру — 960 монет. Цены подобраны так, чтобы первое улучшение
появлялось после 5–6 уровней, а полный выкуп оставлял небольшой запас.
*/
export const SHOP_ITEMS: IShopItem[] = [
    {
        id: 'shock-absorber',
        name: 'Амортизатор',
        description: 'Постоянное улучшение: один раз за уровень поглощает удар о стену и сохраняет программу при провале',
        icon: '🛡️',
        price: 180,
        category: 'upgrade',
        maxLevel: 1,
        effect: { type: 'wallInsurance' },
    },
    {
        id: 'hint-pack',
        name: 'Набор подсказок',
        description: '3 подсказки. Каждая открывается кнопкой в задании уровня',
        icon: '💡',
        price: 60,
        category: 'consumable',
        effect: { type: 'hint', packSize: 3 },
    },
    {
        id: 'turbo',
        name: 'Турбо-робот',
        description: 'Постоянное улучшение: открывает управление скоростью проигрывания 1×, 2× и 4×',
        icon: '⚡',
        price: 150,
        category: 'upgrade',
        maxLevel: 1,
        effect: { type: 'playbackSpeed', multiplier: 2 },
    },
];
