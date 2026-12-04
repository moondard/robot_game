import { create } from 'zustand';

import { LEVELS } from '../../data/Levels';
import { SHOP_ITEMS } from '../../data/ShopItems';

import type { ILevelProgress } from '../../interfaces/Level';
import type { IProgressStore, PurchaseResult } from './interface';

/*
Генерация 25 уровней: 5 глав по 5 уровней.
Уровень 1 доступен, остальные заблокированы.
*/
function createInitialLevels(): ILevelProgress[] {
    return LEVELS.map((level, index) => ({
        id: level.id,
        name: level.name,
        type: level.type,
        status: index === 0 ? 'available' : 'locked',
        stars: 0,
    }));
}

// Zustand-стор прогресса: уровни, монеты, действия
export const useProgressStore = create<IProgressStore>((set, get) => ({
    levels: createInitialLevels(),
    coins: 0,
    coinsEarned: 0,
    upgrades: {},
    inventory: {},

    actions: {
        // Отметить уровень пройденным, сохранить звёзды и открыть следующий
        completeLevel: (id, stars) => {
            const { levels } = get();
            const updatedLevels = levels.map((lvl) => {
                if (lvl.id === id) {
                    return {
                        ...lvl,
                        status: 'completed' as const,
                        stars: Math.max(lvl.stars, stars),
                    };
                }
                // Открываем следующий уровень, если он был заблокирован
                if (lvl.id === id + 1 && lvl.status === 'locked') {
                    return { ...lvl, status: 'available' as const };
                }
                return lvl;
            });

            set({ levels: updatedLevels });
        },

        // Начислить монеты: текущий баланс и накопительный счётчик заработка
        addCoins: (amount) => {
            const { coins, coinsEarned } = get();
            set({ coins: coins + amount, coinsEarned: coinsEarned + amount });
        },

        // Купить товар: списать монеты и записать улучшение или расходник
        purchase: (itemId): PurchaseResult => {
            const item = SHOP_ITEMS.find((shopItem) => shopItem.id === itemId);
            if (!item) return { ok: false, reason: 'unknown-item' };

            const { coins, upgrades, inventory } = get();
            const ownedLevel = upgrades[itemId] ?? 0;
            const isConsumable = item.category === 'consumable';

            // Улучшение уже куплено до максимума
            if (!isConsumable && ownedLevel >= (item.maxLevel ?? 1)) {
                return { ok: false, reason: 'already-owned' };
            }
            // Не хватает монет
            if (coins < item.price) {
                return { ok: false, reason: 'insufficient-coins' };
            }

            // Для расходников количество зависит от размера набора
            const packSize = item.effect.type === 'hint' ? item.effect.packSize : 1;

            set({
                coins: coins - item.price,
                upgrades: isConsumable ? upgrades : { ...upgrades, [itemId]: ownedLevel + 1 },
                inventory: isConsumable
                    ? { ...inventory, [itemId]: (inventory[itemId] ?? 0) + packSize }
                    : inventory,
            });
            return { ok: true };
        },
    },
}));

// Хук только для действий — оптимизация: не перерендеривает при изменении данных
export const useProgressStoreActions = () =>
    useProgressStore((state) => state.actions);