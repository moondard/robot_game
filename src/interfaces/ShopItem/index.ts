export type ShopItemCategory = 'upgrade' | 'consumable' | 'cosmetic';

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
    maxLevel?: number;
    effect: ShopEffect;
}
