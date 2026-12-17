import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { SHOP_ITEMS } from '../../data/ShopItems';
import type { IShopItem } from '../../interfaces/ShopItem';
import { useProgressStore } from '../../store/Progress/useProgressStore';

import './styles.scss';

/*
Экран магазина улучшений.
Баланс, покупки и инвентарь хранятся на сервере.
Эффекты пока только сохраняются при покупке — подключение в игре отдельно.
*/
export function Shop() {
    const navigate = useNavigate();
    const coins = useProgressStore((state) => state.coins);
    const upgrades = useProgressStore((state) => state.upgrades);
    const inventory = useProgressStore((state) => state.inventory);
    const purchase = useProgressStore((state) => state.purchase);

    // Короткая обратная связь для пользователя (в том числе для скринридеров)
    const [message, setMessage] = useState('');
    // id товара, покупка которого выполняется прямо сейчас
    const [purchasingId, setPurchasingId] = useState<string | null>(null);

    const handleBuy = async (item: IShopItem) => {
        if (purchasingId !== null) return;
        setPurchasingId(item.id);
        setMessage('');

        const result = await purchase(item.id);
        setPurchasingId(null);

        if (result.ok) {
            setMessage(`${item.name} — куплено`);
        } else if (result.reason === 'insufficient-coins') {
            setMessage(`Не хватает ${item.price - coins} монет`);
        } else if (result.reason === 'already-owned') {
            setMessage(`${item.name} уже куплено`);
        } else if (result.reason === 'unknown-item') {
            setMessage('Товар не найден');
        } else {
            setMessage('Покупка не удалась. Попробуйте ещё раз.');
        }
    };

    return (
        <div className="shop">
            <header className="shop__header">
                <button className="shop__back" onClick={() => navigate('/menu')}>
                    ← Назад
                </button>
                <h1 className="shop__title">Магазин</h1>
                <div className="shop__coins">🪙 {coins}</div>
            </header>

            <p className="shop__message" role="status" aria-live="polite">
                {message}
            </p>

            <div className="shop__grid">
                {SHOP_ITEMS.map((item) => {
                    const ownedLevel = upgrades[item.id] ?? 0;
                    const stock = inventory[item.id] ?? 0;
                    const isConsumable = item.category === 'consumable';
                    const packSize = item.effect.type === 'hint' ? item.effect.packSize : 0;
                    const isOwned = !isConsumable && ownedLevel >= (item.maxLevel ?? 1);
                    const affordable = coins >= item.price;

                    return (
                        <div key={item.id} className={`shop__card ${isOwned ? 'shop__card--owned' : ''}`}>
                            <div className="shop__card-icon">{item.icon}</div>
                            <div className="shop__card-name">{item.name}</div>
                            <div className="shop__card-description">{item.description}</div>
                            {item.effect.type === 'hint' && (
                                <div className="shop__card-note">{packSize} шт. за покупку</div>
                            )}
                            {!isConsumable && (
                                <div className="shop__card-note">Постоянное улучшение</div>
                            )}
                            <div className="shop__card-footer">
                                <span className="shop__card-price">🪙 {item.price}</span>
                                <button
                                    className="shop__card-buy"
                                    disabled={isOwned || !affordable || purchasingId !== null}
                                    onClick={() => void handleBuy(item)}
                                >
                                    {isOwned
                                        ? 'Активно'
                                        : purchasingId === item.id
                                            ? '…'
                                            : affordable
                                                ? isConsumable && stock > 0 ? 'Купить ещё' : 'Купить'
                                                : `Не хватает ${item.price - coins}`}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
