import type { Category, Occasion, OutfitSlot, Pattern, Season, Style, Weather } from '../types';

export const APP_NAME = 'Drobe';
export const APP_VERSION = '1.2.3';
export const TAGLINE = 'Your wardrobe. Reimagined.';
export const ASSISTANT_NAME = 'Drobey';

export const CATEGORIES: Category[] = [
  'Shirts',
  'T-shirts',
  'Pants',
  'Jeans',
  'Shorts',
  'Jackets',
  'Hoodies',
  'Sweaters',
  'Shoes',
  'Accessories',
  'Dresses',
  'Skirts',
];

export const PATTERNS: Pattern[] = [
  'Solid',
  'Striped',
  'Checked',
  'Floral',
  'Graphic',
  'Denim',
  'Knit',
  'Textured',
  'Polka dot',
  'Camo',
  'Other',
];

export const SEASONS: Season[] = ['Spring', 'Summer', 'Autumn', 'Winter', 'All seasons'];

export const STYLES: Style[] = [
  'Minimal',
  'Classic',
  'Smart casual',
  'Streetwear',
  'Elegant',
  'Sporty',
  'Romantic',
  'Vintage',
  'Trendy',
];

export const OCCASIONS: Occasion[] = ['Casual', 'Work', 'Date night', 'Party', 'Formal', 'Active', 'Travel'];
export const WEATHERS: Weather[] = ['Warm', 'Mild', 'Cool', 'Cold', 'Rainy'];
export const PREFERRED_STYLES = ['Any', ...STYLES];

export interface ColorOption {
  name: string;
  hex: string;
}

export const COLORS: ColorOption[] = [
  { name: 'Black', hex: '#1B1B1B' },
  { name: 'White', hex: '#F5F3EF' },
  { name: 'Grey', hex: '#8D8A90' },
  { name: 'Beige', hex: '#CDB591' },
  { name: 'Cream', hex: '#EFE4D2' },
  { name: 'Brown', hex: '#7B5434' },
  { name: 'Tan', hex: '#B98553' },
  { name: 'Navy', hex: '#283C5C' },
  { name: 'Blue', hex: '#4D6E94' },
  { name: 'Light blue', hex: '#9BB8D6' },
  { name: 'Olive', hex: '#666D4C' },
  { name: 'Green', hex: '#3F6A52' },
  { name: 'Red', hex: '#B33A3A' },
  { name: 'Burgundy', hex: '#6E2433' },
  { name: 'Pink', hex: '#E7B6C8' },
  { name: 'Lavender', hex: '#B9A7E8' },
  { name: 'Purple', hex: '#6E4FA3' },
  { name: 'Yellow', hex: '#E5C35A' },
  { name: 'Orange', hex: '#D98245' },
  { name: 'Multicolor', hex: '#C77DBB' },
];

export interface CategoryMeta {
  slot: OutfitSlot;
  plural: string;
  singular: string;
  icon: string;
  color: string;
  types: string[];
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  Shirts: {
    slot: 'top',
    plural: 'Shirts',
    singular: 'Shirt',
    icon: 'shirt-outline',
    color: '#6C8BB0',
    types: ['Oxford shirt', 'Linen shirt', 'Flannel shirt', 'Striped shirt', 'Overshirt', 'Polo shirt'],
  },
  'T-shirts': {
    slot: 'top',
    plural: 'T-shirts',
    singular: 'T-shirt',
    icon: 'shirt-outline',
    color: '#8B7BB8',
    types: ['Crew-neck tee', 'Graphic tee', 'V-neck tee', 'Boxy tee', 'Long-sleeve tee'],
  },
  Pants: {
    slot: 'bottom',
    plural: 'Pants',
    singular: 'Pants',
    icon: 'resize-outline',
    color: '#737B5A',
    types: ['Chinos', 'Cargo trousers', 'Tailored trousers', 'Wide-leg pants', 'Joggers', 'Leggings'],
  },
  Jeans: {
    slot: 'bottom',
    plural: 'Jeans',
    singular: 'Jeans',
    icon: 'resize-outline',
    color: '#4D6E94',
    types: ['Straight-leg jeans', 'Slim jeans', 'Wide-leg jeans', 'Mom jeans', 'Relaxed jeans'],
  },
  Shorts: {
    slot: 'bottom',
    plural: 'Shorts',
    singular: 'Shorts',
    icon: 'resize-outline',
    color: '#C59A64',
    types: ['Denim shorts', 'Chino shorts', 'Sports shorts', 'Linen shorts'],
  },
  Jackets: {
    slot: 'outer',
    plural: 'Jackets & coats',
    singular: 'Jacket or coat',
    icon: 'layers-outline',
    color: '#9D8264',
    types: ['Blazer', 'Trench coat', 'Denim jacket', 'Bomber jacket', 'Leather jacket', 'Puffer jacket', 'Rain jacket'],
  },
  Hoodies: {
    slot: 'top',
    plural: 'Hoodies & sweatshirts',
    singular: 'Hoodie',
    icon: 'shirt-outline',
    color: '#746F86',
    types: ['Pullover hoodie', 'Zip-up hoodie', 'Crewneck sweatshirt'],
  },
  Sweaters: {
    slot: 'top',
    plural: 'Sweaters & knits',
    singular: 'Sweater',
    icon: 'shirt-outline',
    color: '#B8946E',
    types: ['Crew-neck sweater', 'Cardigan', 'Turtleneck', 'Knit vest'],
  },
  Shoes: {
    slot: 'shoes',
    plural: 'Shoes',
    singular: 'Shoes',
    icon: 'footsteps-outline',
    color: '#5F5A68',
    types: ['Sneakers', 'Loafers', 'Boots', 'Heels', 'Sandals', 'Chelsea boots', 'Running shoes'],
  },
  Accessories: {
    slot: 'accessory',
    plural: 'Accessories',
    singular: 'Accessory',
    icon: 'watch-outline',
    color: '#B98553',
    types: ['Tote bag', 'Crossbody bag', 'Backpack', 'Watch', 'Cap', 'Scarf', 'Belt', 'Sunglasses', 'Jewelry'],
  },
  Dresses: {
    slot: 'dress',
    plural: 'Dresses',
    singular: 'Dress',
    icon: 'woman-outline',
    color: '#B46A8A',
    types: ['Midi dress', 'Maxi dress', 'Wrap dress', 'Slip dress', 'Shirt dress', 'Evening dress'],
  },
  Skirts: {
    slot: 'bottom',
    plural: 'Skirts',
    singular: 'Skirt',
    icon: 'resize-outline',
    color: '#B46A8A',
    types: ['Midi skirt', 'Mini skirt', 'Pleated skirt', 'Denim skirt', 'Maxi skirt'],
  },
};

export const SLOT_LABEL: Record<OutfitSlot, string> = {
  top: 'Top',
  bottom: 'Bottom',
  outer: 'Layer',
  shoes: 'Shoes',
  accessory: 'Accessory',
  dress: 'Dress',
};

export const OUTFIT_SLOT_ORDER: OutfitSlot[] = ['outer', 'top', 'dress', 'bottom', 'shoes', 'accessory'];

export const BUSY_PATTERNS: Pattern[] = ['Striped', 'Checked', 'Floral', 'Graphic', 'Polka dot', 'Camo'];

export const OCCASION_SUBTITLE: Record<Occasion, string> = {
  Casual: 'Easy, everyday looks',
  Work: 'Polished and office-ready',
  'Date night': 'A little elevated, a lot you',
  Party: 'Plans that go past dark',
  Formal: 'Dressed to impress',
  Active: 'Comfort that keeps up',
  Travel: 'Comfort meets style',
};

export const OCCASION_ICON: Record<Occasion, string> = {
  Casual: 'cafe-outline',
  Work: 'briefcase-outline',
  'Date night': 'heart-outline',
  Party: 'sparkles-outline',
  Formal: 'ribbon-outline',
  Active: 'barbell-outline',
  Travel: 'airplane-outline',
};

export const WEATHER_ICON: Record<Weather, string> = {
  Warm: 'sunny-outline',
  Mild: 'partly-sunny-outline',
  Cool: 'cloud-outline',
  Cold: 'snow-outline',
  Rainy: 'rainy-outline',
};

export function slotForCategory(category: Category): OutfitSlot {
  return CATEGORY_META[category]?.slot ?? 'top';
}

export function colorHexFor(name: string, fallback = '#B9A7E8'): string {
  const match = COLORS.find((c) => c.name.toLowerCase() === (name || '').toLowerCase());
  return match?.hex ?? fallback;
}

export function isBusyPattern(pattern: Pattern): boolean {
  return BUSY_PATTERNS.includes(pattern);
}

export function colorNameFor(hex: string): string {
  const clean = (hex || '').toLowerCase();
  const match = COLORS.find((c) => c.hex.toLowerCase() === clean);
  return match?.name ?? '';
}
