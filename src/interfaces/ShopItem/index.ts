export type ShopItemCategory = 'upgrade' | 'consumable' | 'cosmetic';

/*
Декларативное описание эффекта товара.
Эффекты пока хранятся в сторе и не подключены к игре —
подключение на стороне Game/интерпретатора будет отдельно.
*/
export type ShopEffect =
    | { type: 'wallInsurance' }
    | { type: 'hint'; packSize: number }
    | { type: 'trail' }
    | { type: 'playbackSpeed'; multiplier: number }
    | { type: 'skin'; value: string };

export interface IShopItem {
    id: string;
    name: string;
    description: string;
    icon: string;
    price: number;
    category: ShopItemCategory;
    // Максимальный уровень покупки для улучшений; undefined — покупается многократно (расходники)
    maxLevel?: number;
    effect: ShopEffect;
}
