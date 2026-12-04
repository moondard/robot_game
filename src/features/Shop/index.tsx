import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { SHOP_ITEMS } from '../../data/ShopItems';
import type { IShopItem } from '../../interfaces/ShopItem';
import { useProgressStore } from '../../store/Progress/useProgressStore';

import './styles.scss';

/*
Экран магазина улучшений.
Баланс и покупки берутся из стора прогресса.
Эффекты пока только сохраняются при покупке — подключение в игре отдельно.
*/
export function Shop() {
    const navigate = useNavigate();
    const coins = useProgressStore((state) => state.coins);
    const upgrades = useProgressStore((state) => state.upgrades);
    const inventory = useProgressStore((state) => state.inventory);
    const purchase = useProgressStore((state) => state.actions.purchase);

    // Короткая обратная связь для пользователя (в том числе для скринридеров)
    const [message, setMessage] = useState('');

    const handleBuy = (item: IShopItem) => {
        const result = purchase(item.id);

        if (result.ok) {
            setMessage(`${item.name} — куплено`);
        } else if (result.reason === 'insufficient-coins') {
            setMessage(`Не хватает ${item.price - coins} монет`);
        } else if (result.reason === 'already-owned') {
            setMessage(`${item.name} уже куплено`);
        } else {
            setMessage('Товар не найден');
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
                    const isOwned = !isConsumable && ownedLevel >= (item.maxLevel ?? 1);
                    const affordable = coins >= item.price;

                    return (
                        <div key={item.id} className={`shop__card ${isOwned ? 'shop__card--owned' : ''}`}>
                            <div className="shop__card-icon">{item.icon}</div>
                            <div className="shop__card-name">{item.name}</div>
                            <div className="shop__card-description">{item.description}</div>
                            {isConsumable && stock > 0 && (
                                <div className="shop__card-stock">В запасе: {stock}</div>
                            )}
                            <div className="shop__card-footer">
                                <span className="shop__card-price">🪙 {item.price}</span>
                                <button
                                    className="shop__card-buy"
                                    disabled={isOwned || !affordable}
                                    onClick={() => handleBuy(item)}
                                >
                                    {isOwned ? 'Куплено' : affordable ? 'Купить' : `Не хватает ${item.price - coins}`}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
