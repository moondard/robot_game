import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { LEVELS } from '../../data/Levels';
import { SHOP_ITEMS } from '../../data/ShopItems';

import type { ICompleteResult, IProgressStore } from './interface';

/*
Генерация 25 уровней: 5 глав по 5 уровней.
Уровень 1 доступен, остальные заблокированы.
*/
function createInitialLevels(): IProgressStore['levels'] {
    return LEVELS.map((level, index) => ({
        id: level.id,
        name: level.name,
        chapter: level.chapter,
        status: index === 0 ? 'available' : 'locked',
        stars: 0,
    }));
}

/*
Zustand-стор прогресса: уровни, монеты, покупки.
Прогресс сохраняется в localStorage (persist).
*/
export const useProgressStore = create<IProgressStore>()(
    persist(
        (set, get) => ({
            levels: createInitialLevels(),
            coins: 0,
            coinsEarned: 0,
            upgrades: {},
            inventory: {},

            actions: {
                // Отметить уровень пройденным, сохранить звёзды и открыть следующий
                completeLevel: (id, stars): ICompleteResult => {
                    const { levels } = get();
                    const index = levels.findIndex((lvl) => lvl.id === id);
                    const target = levels[index];
                    if (!target) {
                        return { isFirst: false, improved: false, previousStars: 0 };
                    }

                    const isFirst = target.status !== 'completed';
                    const previousStars = target.stars;
                    const improved = stars > previousStars;

                    // Следующий уровень по порядку, а не id + 1
                    const nextLevelId = LEVELS[index + 1]?.id;

                    const updatedLevels = levels.map((lvl) => {
                        if (lvl.id === id) {
                            return {
                                ...lvl,
                                status: 'completed' as const,
                                stars: Math.max(lvl.stars, stars),
                            };
                        }
                        if (lvl.id === nextLevelId && lvl.status === 'locked') {
                            return { ...lvl, status: 'available' as const };
                        }
                        return lvl;
                    });

                    set({ levels: updatedLevels });
                    return { isFirst, improved, previousStars };
                },

                // Начислить монеты: текущий баланс и накопительный счётчик заработка
                addCoins: (amount) => {
                    const { coins, coinsEarned } = get();
                    set({ coins: coins + amount, coinsEarned: coinsEarned + amount });
                },

                // Купить товар: списать монеты и записать улучшение или расходник
                purchase: (itemId) => {
                    const shopItem = SHOP_ITEMS.find((item) => item.id === itemId);
                    if (!shopItem) return { ok: false, reason: 'unknown-item' };

                    const { coins, upgrades, inventory } = get();
                    const ownedLevel = upgrades[itemId] ?? 0;
                    const isConsumable = shopItem.category === 'consumable';

                    // Улучшение уже куплено до максимума
                    if (!isConsumable && ownedLevel >= (shopItem.maxLevel ?? 1)) {
                        return { ok: false, reason: 'already-owned' };
                    }
                    // Не хватает монет
                    if (coins < shopItem.price) {
                        return { ok: false, reason: 'insufficient-coins' };
                    }

                    // Для расходников количество зависит от размера набора
                    const packSize = shopItem.effect.type === 'hint' ? shopItem.effect.packSize : 1;

                    set({
                        coins: coins - shopItem.price,
                        upgrades: isConsumable
                            ? upgrades
                            : { ...upgrades, [itemId]: ownedLevel + 1 },
                        inventory: isConsumable
                            ? { ...inventory, [itemId]: (inventory[itemId] ?? 0) + packSize }
                            : inventory,
                    });
                    return { ok: true };
                },
            },
        }),
        {
            name: 'robot-game-progress',
            // Сохраняем только данные: функции-действия не должны попадать в localStorage
            partialize: (state) => ({
                levels: state.levels,
                coins: state.coins,
                coinsEarned: state.coinsEarned,
                upgrades: state.upgrades,
                inventory: state.inventory,
            }),
        },
    ),
);

// Хук только для действий — оптимизация: не перерендеривает при изменении данных
export const useProgressStoreActions = () =>
    useProgressStore((state) => state.actions);
