import type {
  ClothingItem,
  Occasion,
  OutfitSlot,
  OutfitConstraints,
  OutfitSuggestion,
  Season,
  Weather,
} from '../types';
import { isBusyPattern, slotForCategory } from './constants';

const WEATHER_SEASONS: Record<Weather, Season[]> = {
  Warm: ['Summer', 'Spring'],
  Mild: ['Spring', 'Autumn', 'Summer', 'Winter'],
  Cool: ['Autumn', 'Spring', 'Winter'],
  Cold: ['Winter', 'Autumn'],
  Rainy: ['Autumn', 'Spring', 'Winter'],
};

const OCCASION_WORD: Record<Occasion, string> = {
  Casual: 'an easygoing day',
  Work: 'a workday',
  'Date night': 'a date night',
  Party: 'a night out',
  Formal: 'a formal occasion',
  Active: 'an active day',
  Travel: 'a travel day',
};

const WEATHER_PHRASE: Record<Weather, string> = {
  Warm: 'warm weather',
  Mild: 'mild weather',
  Cool: 'cooler weather',
  Cold: 'cold weather',
  Rainy: 'rainy weather',
};

const TITLES: Record<Occasion, string[]> = {
  Casual: ['Easy Everyday', 'Off-Duty Edit', 'Simple & Sharp'],
  Work: ['Workday Edit', 'Polished & Ready', 'Office Ease'],
  'Date night': ['Date Night Edit', 'Evening Charm', 'After-Dark Ease'],
  Party: ['Party Ready', 'Night Out Edit', 'Good Times'],
  Formal: ['Formal Edit', 'Elegant Affair', 'Dressed to Impress'],
  Active: ['Move Easy', 'Active Edit', 'On the Go'],
  Travel: ['Travel Light', 'Roam Free', 'Jet-Set Ease'],
};

export interface SlotCandidate {
  item: ClothingItem;
  score: number;
}

function textOf(item: ClothingItem): string {
  return `${item.name} ${item.type}`.toLowerCase();
}

export function scoreItem(item: ClothingItem, constraints: OutfitConstraints, random: () => number): number {
  const slot = slotForCategory(item.category);
  const text = textOf(item);
  const { occasion, weather, preferredStyle, preferredColors } = constraints;
  let score = 0;

  // Season and weather.
  if (item.seasons.includes('All seasons')) {
    score += 1.8;
  } else if (item.seasons.some((s) => WEATHER_SEASONS[weather].includes(s))) {
    score += 2.6;
  } else {
    score -= 3.5;
  }
  if (weather === 'Warm') {
    if (slot === 'top' && (item.category === 'Sweaters' || item.category === 'Hoodies')) score -= 4.5;
    if (item.category === 'Shorts') score += 2;
  }
  if (weather === 'Cold') {
    if (item.category === 'Shorts') score -= 8;
    if (item.category === 'Sweaters' || item.category === 'Hoodies') score += 1.6;
    if (item.category === 'T-shirts') score -= 1.2;
  }
  if (weather === 'Rainy') {
    if (/sandal|canvas|suede/.test(text)) score -= 3;
    if (slot === 'outer' && /trench|rain|parka|puffer|coat/.test(text)) score += 2;
  }

  // Occasion fitness.
  switch (occasion) {
    case 'Formal': {
      if (slot === 'outer') score += /blazer|coat|suit/.test(text) ? 3 : -2.5;
      if (slot === 'top') score += item.category === 'Shirts' ? 2 : item.category === 'Sweaters' ? 1 : -5;
      if (slot === 'bottom') score += item.category === 'Shorts' ? -9 : item.category === 'Jeans' ? -1.5 : 1.5;
      if (slot === 'dress') score += /evening|maxi|midi|slip/.test(text) ? 1.5 : 0;
      if (slot === 'shoes') score += /heel|loafer|boot|oxford|dress/.test(text) ? 3 : /sneaker|running|sport/.test(text) ? -5 : 0;
      if (slot === 'accessory') score += 0.8;
      break;
    }
    case 'Work': {
      if (slot === 'top') score += item.category === 'Shirts' ? 2 : item.category === 'Hoodies' ? -5 : item.category === 'Sweaters' ? 1.2 : -0.5;
      if (slot === 'bottom') score += item.category === 'Shorts' ? -5.5 : item.category === 'Pants' ? 1.6 : item.category === 'Skirts' ? 1 : 0.2;
      if (slot === 'outer') score += /blazer|coat|trench|overshirt/.test(text) ? 2.2 : 0;
      if (slot === 'shoes') score += /sneaker|running|sport/.test(text) ? -1.8 : /loafer|boot|oxford|heel/.test(text) ? 2 : 0.3;
      if (slot === 'accessory') score += 0.8;
      break;
    }
    case 'Active': {
      if (slot === 'shoes') score += /sneaker|running|trainer|sport/.test(text) ? 3.6 : -3.2;
      if (slot === 'top') score += item.category === 'T-shirts' || item.category === 'Hoodies' ? 2 : item.category === 'Sweaters' ? -1.5 : -1;
      if (slot === 'bottom') score += item.category === 'Shorts' ? 2.5 : item.category === 'Pants' || item.category === 'Jeans' ? 0.6 : -2.5;
      if (slot === 'outer') score += /blazer|trench|coat/.test(text) ? -5 : 0;
      if (slot === 'accessory') score += /cap|backpack|watch/.test(text) ? 2 : -0.7;
      break;
    }
    case 'Date night': {
      if (slot === 'top') score += item.category === 'Shirts' || item.category === 'Sweaters' ? 1 : item.pattern === 'Graphic' ? -1 : 0;
      if (slot === 'outer') score += /blazer|leather|trench|jacket/.test(text) ? 1.4 : 0;
      if (slot === 'shoes') score += /heel|boot|loafer|sneaker/.test(text) ? 0.8 : 0;
      if (slot === 'accessory') score += 1.2;
      break;
    }
    case 'Party': {
      if (slot === 'outer') score += /blazer|leather|jacket/.test(text) ? 1.2 : 0;
      if (slot === 'shoes') score += /heel|boot|sneaker|loafer/.test(text) ? 0.7 : 0;
      if (slot === 'accessory') score += 0.9;
      break;
    }
    case 'Travel': {
      if (slot === 'shoes') score += /sneaker|running|loafer|boot/.test(text) ? 1.2 : /heel/.test(text) ? -2.2 : 0;
      if (slot === 'accessory') score += /bag|backpack|tote|crossbody|cap/.test(text) ? 1.8 : 0;
      break;
    }
    default:
      break;
  }

  if (item.pattern === 'Graphic' && (occasion === 'Formal' || occasion === 'Work')) score -= 3;
  if (preferredStyle && preferredStyle !== 'Any' && item.styles.includes(preferredStyle as ClothingItem['styles'][number])) {
    score += 2.7;
  }
  if (preferredColors.length) {
    const hasPreferred = preferredColors.some(
      (c) =>
        c.toLowerCase() === item.color.toLowerCase() ||
        item.secondaryColors.some((s) => s.toLowerCase() === c.toLowerCase()),
    );
    if (hasPreferred) score += 2.4;
  }
  if (item.favorite) score += 0.15;
  if (item.wearCount === 0) score += 0.55;
  score += random() * 2.8;
  return score;
}

function sortCandidates(items: ClothingItem[], constraints: OutfitConstraints, random: () => number): SlotCandidate[] {
  return items
    .map((item) => ({ item, score: scoreItem(item, constraints, random) }))
    .sort((a, b) => b.score - a.score);
}

function styleOverlap(a: ClothingItem, b: ClothingItem): boolean {
  return a.styles.some((s) => b.styles.includes(s));
}

function pickRandom<T>(list: T[], random: () => number, spread = 3): T {
  const take = Math.min(list.length, spread);
  const index = Math.min(take - 1, Math.floor(random() * take));
  return list[index];
}

export function outfitKey(itemIds: string[]): string {
  return [...itemIds].sort().join('|');
}

export interface GenerateOptions {
  excludeKeys?: string[];
  random?: () => number;
}

/**
 * A transparent local stylist. It uses only owned items and deterministic
 * compatibility rules; it is never labelled as AI in the interface.
 */
export function generateLocalOutfit(
  items: ClothingItem[],
  constraints: OutfitConstraints,
  options: GenerateOptions = {},
): OutfitSuggestion | null {
  const random = options.random ?? Math.random;
  const excluded = new Set(options.excludeKeys ?? []);
  const bySlot: Record<OutfitSlot, ClothingItem[]> = {
    top: [],
    bottom: [],
    outer: [],
    shoes: [],
    accessory: [],
    dress: [],
  };
  for (const item of items) bySlot[slotForCategory(item.category)].push(item);

  const tops = sortCandidates(bySlot.top, constraints, random).slice(0, 8).map((c) => c.item);
  const bottoms = sortCandidates(bySlot.bottom, constraints, random).slice(0, 8).map((c) => c.item);
  const dresses = sortCandidates(bySlot.dress, constraints, random).slice(0, 5).map((c) => c.item);
  const outerRanked = sortCandidates(bySlot.outer, constraints, random);
  const shoesRanked = sortCandidates(bySlot.shoes, constraints, random).slice(0, 4).map((c) => c.item);
  const accessoryRanked = sortCandidates(bySlot.accessory, constraints, random).slice(0, 3).map((c) => c.item);

  const needsOuter = constraints.weather === 'Cold' || constraints.weather === 'Rainy';
  let outerOptions: Array<ClothingItem | null> = [null];
  if (needsOuter && outerRanked.length) {
    outerOptions = outerRanked.slice(0, 3).map((c) => c.item);
  } else if (constraints.weather === 'Cool' && outerRanked.length) {
    outerOptions = [null, ...outerRanked.slice(0, 2).map((c) => c.item)];
  }
  const accessoryOptions: Array<ClothingItem | null> = accessoryRanked.length
    ? [null, ...accessoryRanked.slice(0, 2)]
    : [null];
  const shoesOptions: Array<ClothingItem | null> = shoesRanked.length ? shoesRanked : [null];

  type Combo = { items: ClothingItem[]; score: number; key: string };
  const combos: Combo[] = [];

  const consider = (chosen: Array<ClothingItem | null>) => {
    const list = chosen.filter((i): i is ClothingItem => Boolean(i));
    if (list.length < 2) return;
    const top = list.find((i) => slotForCategory(i.category) === 'top');
    const dress = list.find((i) => slotForCategory(i.category) === 'dress');
    const bottom = list.find((i) => slotForCategory(i.category) === 'bottom');
    const outer = list.find((i) => slotForCategory(i.category) === 'outer');
    const busy = [top, dress, bottom, outer].filter((i): i is ClothingItem => Boolean(i) && isBusyPattern(i!.pattern));
    if (busy.length > 1) return;
    let score = list.reduce((sum, i) => sum + scoreItem(i, constraints, () => 0.5), 0);
    if (top && bottom) {
      if (styleOverlap(top, bottom)) score += 0.9;
      if (top.category === 'Shirts' && bottom.category === 'Jeans') score += 0.3;
      if (constraints.occasion === 'Work' && top.category === 'Shirts' && bottom.category === 'Pants') score += 0.7;
    }
    if (outer && (top || dress) && styleOverlap(outer, (top ?? dress)!)) score += 0.5;
    combos.push({ items: list, score, key: outfitKey(list.map((i) => i.id)) });
  };

  for (const outer of outerOptions) {
    for (const shoes of shoesOptions) {
      for (const accessory of accessoryOptions) {
        for (const top of tops) {
          for (const bottom of bottoms) {
            consider([top, bottom, outer, shoes, accessory]);
          }
        }
        for (const dress of dresses) {
          consider([dress, outer, shoes, accessory]);
        }
      }
    }
  }

  if (!combos.length) return null;
  combos.sort((a, b) => b.score - a.score);
  let pool = combos.filter((c) => !excluded.has(c.key));
  if (!pool.length) pool = combos.filter((c) => c.key !== combos[0].key);
  if (!pool.length) pool = combos;
  const chosen = pickRandom(pool, random, 4);
  const selected = chosen.items;

  const outer = selected.find((i) => slotForCategory(i.category) === 'outer');
  const shoes = selected.find((i) => slotForCategory(i.category) === 'shoes');
  const accessory = selected.find((i) => slotForCategory(i.category) === 'accessory');
  const dress = selected.find((i) => slotForCategory(i.category) === 'dress');
  const top = selected.find((i) => slotForCategory(i.category) === 'top');
  const bottom = selected.find((i) => slotForCategory(i.category) === 'bottom');

  let description: string;
  if (dress) {
    description = `For ${OCCASION_WORD[constraints.occasion]} in ${WEATHER_PHRASE[constraints.weather]}, start with the ${dress.name}`;
  } else {
    description = `For ${OCCASION_WORD[constraints.occasion]} in ${WEATHER_PHRASE[constraints.weather]}, pair the ${top!.name} with the ${bottom!.name}`;
  }
  if (outer) description += `, layered with the ${outer.name}`;
  if (shoes) description += ` and finished with the ${shoes.name}`;
  if (accessory) description += `, plus the ${accessory.name} to tie it together`;
  description += '. ';

  const preferredStyle = constraints.preferredStyle;
  const styleMatched =
    preferredStyle && preferredStyle !== 'Any' && selected.some((i) => i.styles.includes(preferredStyle as ClothingItem['styles'][number]));
  const colorMatched =
    constraints.preferredColors.length > 0 &&
    selected.some(
      (i) =>
        constraints.preferredColors.some((c) => c.toLowerCase() === i.color.toLowerCase()) ||
        i.secondaryColors.some((s) => constraints.preferredColors.some((c) => c.toLowerCase() === s.toLowerCase())),
    );

  if (colorMatched) {
    description += 'Your preferred colors lead the palette, so the whole look feels pulled together.';
  } else if (styleMatched) {
    description += `It leans into the ${preferredStyle.toLowerCase()} mood you asked for without trying too hard.`;
  } else if (selected.some((i) => isBusyPattern(i.pattern))) {
    description += 'One patterned piece takes the lead while the rest stays calm and balanced.';
  } else {
    description += 'Easy colors and clean lines make this simple to put on and feel good in.';
  }

  let tip: string;
  if (!shoes) {
    tip = 'Add a pair of shoes to finish the look.';
  } else if (accessory && constraints.occasion !== 'Active') {
    tip = `Keep the ${accessory.name.toLowerCase()} as your one statement piece and let everything else stay quiet.`;
  } else if (outer) {
    tip = `Leave the ${outer.name.toLowerCase()} open for a relaxed line, or button it for a sharper finish.`;
  } else if (constraints.weather === 'Warm') {
    tip = 'Choose breathable fabrics and roll any long sleeves for a cooler finish.';
  } else if (constraints.occasion === 'Work') {
    tip = 'Tuck the top in and add a simple belt to make the silhouette feel intentional.';
  } else {
    tip = 'Keep accessories minimal so the outfit feels effortless rather than overstyled.';
  }

  const title = pickRandom(TITLES[constraints.occasion], random, TITLES[constraints.occasion].length);

  return {
    itemIds: selected.map((i) => i.id),
    title,
    description,
    tip,
    source: 'local',
  };
}

export interface ValidationResult {
  valid: boolean;
  reason?: string;
}

/** Checks that an outfit is made only from owned items and follows composition rules. */
export function validateGeneratedOutfit(itemIds: string[], items: ClothingItem[]): ValidationResult {
  if (!Array.isArray(itemIds) || itemIds.length < 2) {
    return { valid: false, reason: 'An outfit needs at least two pieces.' };
  }
  const unique = new Set(itemIds);
  if (unique.size !== itemIds.length) return { valid: false, reason: 'An item was used twice.' };

  const byId = new Map(items.map((i) => [i.id, i]));
  const chosen: ClothingItem[] = [];
  for (const id of itemIds) {
    const item = byId.get(id);
    if (!item) return { valid: false, reason: 'The outfit includes a piece that is not in your closet.' };
    chosen.push(item);
  }

  const counts: Record<OutfitSlot, ClothingItem[]> = { top: [], bottom: [], outer: [], shoes: [], accessory: [], dress: [] };
  for (const item of chosen) counts[slotForCategory(item.category)].push(item);

  if (counts.top.length > 1 || counts.bottom.length > 1 || counts.outer.length > 1 || counts.shoes.length > 1 || counts.accessory.length > 1 || counts.dress.length > 1) {
    return { valid: false, reason: 'The outfit has more than one piece for the same body position.' };
  }
  if (counts.dress.length === 1) {
    if (counts.top.length || counts.bottom.length) {
      return { valid: false, reason: 'A dress cannot be paired with a separate top or bottom.' };
    }
  } else if (counts.top.length !== 1 || counts.bottom.length !== 1) {
    return { valid: false, reason: 'The outfit needs one top and one bottom, or a dress.' };
  }

  const busyMain = [...counts.top, ...counts.bottom, ...counts.dress, ...counts.outer].filter((i) => isBusyPattern(i.pattern));
  if (busyMain.length > 1) return { valid: false, reason: 'Two busy patterns clash in this combination.' };

  return { valid: true };
}

/** Owned pieces that can replace one slot in an outfit, best match first. */
export function getReplacementCandidates(
  currentIds: string[],
  replaceId: string,
  items: ClothingItem[],
  constraints: OutfitConstraints,
): ClothingItem[] {
  const byId = new Map(items.map((i) => [i.id, i]));
  const current = currentIds.find((id) => id === replaceId);
  if (!current) return [];
  const currentItem = byId.get(current);
  if (!currentItem) return [];
  const slot = slotForCategory(currentItem.category);
  const currentSet = new Set(currentIds);

  const others = currentIds
    .filter((id) => id !== replaceId)
    .map((id) => byId.get(id))
    .filter((i): i is ClothingItem => Boolean(i));
  const busyElsewhere = [...others]
    .filter((i) => slotForCategory(i.category) !== 'accessory')
    .filter((i) => isBusyPattern(i.pattern)).length;

  return items
    .filter((i) => slotForCategory(i.category) === slot && !currentSet.has(i.id))
    .map((item) => ({ item, score: scoreItem(item, constraints, () => 0.5) }))
    .filter(({ item }) => !(isBusyPattern(item.pattern) && busyElsewhere > 0))
    .sort((a, b) => b.score - a.score)
    .slice(0, 18)
    .map((c) => c.item);
}
