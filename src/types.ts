export type Category =
  | 'Shirts'
  | 'T-shirts'
  | 'Pants'
  | 'Jeans'
  | 'Shorts'
  | 'Jackets'
  | 'Hoodies'
  | 'Sweaters'
  | 'Shoes'
  | 'Accessories'
  | 'Dresses'
  | 'Skirts';

export type Season = 'Spring' | 'Summer' | 'Autumn' | 'Winter' | 'All seasons';

export type Style =
  | 'Minimal'
  | 'Classic'
  | 'Smart casual'
  | 'Streetwear'
  | 'Elegant'
  | 'Sporty'
  | 'Romantic'
  | 'Vintage'
  | 'Trendy';

export type Pattern =
  | 'Solid'
  | 'Striped'
  | 'Checked'
  | 'Floral'
  | 'Graphic'
  | 'Denim'
  | 'Knit'
  | 'Textured'
  | 'Polka dot'
  | 'Camo'
  | 'Other';

export type Occasion = 'Casual' | 'Work' | 'Date night' | 'Party' | 'Formal' | 'Active' | 'Travel';

export type Weather = 'Warm' | 'Mild' | 'Cool' | 'Cold' | 'Rainy';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ColorThemeName = 'lavender' | 'gold' | 'diamond' | 'navy' | 'rose' | 'emerald' | 'sunset' | 'mint' | 'ocean' | 'cherry' | 'forest' | 'sand' | 'midnight' | 'candy';
export type FontPreference = 'drobe' | 'system' | 'serif' | 'rounded' | 'mono' | 'handwritten' | 'condensed' | 'elegant' | 'pixel';

export type ClosetViewMode = 'grid' | 'slider' | 'laundry';
export type ClosetMode = ClosetViewMode;

export type OutfitSlot = 'top' | 'bottom' | 'outer' | 'shoes' | 'accessory' | 'dress';

export interface ClothingItem {
  id: string;
  name: string;
  category: Category;
  type: string;
  color: string;
  colorHex: string;
  secondaryColors: string[];
  pattern: Pattern;
  seasons: Season[];
  styles: Style[];
  imageUri: string;
  favorite: boolean;
  notes: string;
  createdAt: string;
  dirty?: boolean;
  laundryAt?: string;
  wearCount: number;
  lastWornAt?: string;
}

export interface NewClothingItem {
  name: string;
  category: Category;
  type: string;
  color: string;
  colorHex: string;
  secondaryColors: string[];
  pattern: Pattern;
  seasons: Season[];
  styles: Style[];
  imageUri: string;
  favorite: boolean;
  notes: string;
  createdAt?: string;
}

export interface AnalyzedClothing {
  name: string;
  category: Category;
  type: string;
  color: string;
  colorHex: string;
  secondaryColors: string[];
  pattern: Pattern;
  seasons: Season[];
  styles: Style[];
  notes: string;
}

export interface Outfit {
  id: string;
  name: string;
  description: string;
  itemIds: string[];
  favorite: boolean;
  source: 'manual' | 'drobey';
  occasion?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OutfitInput {
  name: string;
  description: string;
  itemIds: string[];
  favorite: boolean;
  source: 'manual' | 'drobey';
  occasion?: string;
}

export interface Plan {
  id: string;
  date: string;
  outfitId: string;
  note: string;
  createdAt: string;
}

export interface OutfitHistoryEntry {
  id: string;
  outfitId: string;
  date: string;
  kind: 'worn' | 'planned';
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
  tone?: 'normal' | 'setup' | 'error';
}

export interface Profile {
  name: string;
  onboarded: boolean;
  theme: ThemePreference;
  colorTheme?: ColorThemeName;
  font?: FontPreference;
  cornerRadius?: 'sharp' | 'small' | 'medium' | 'large';
  textSize?: 'sm' | 'md' | 'lg';
}

export interface PersistedState {
  version: 1;
  profile: Profile;
  items: ClothingItem[];
  outfits: Outfit[];
  plans: Plan[];
  outfitHistory: OutfitHistoryEntry[];
  chat: ChatMessage[];
  seededDemo: boolean;
  installPromptDismissed: boolean;
  closet3DView?: boolean;
  closetViewMode: ClosetViewMode;
  soundEnabled?: boolean;
}

export interface AiStatus {
  reachable: boolean;
  configured: boolean;
  provider?: string;
  textModel?: string;
  visionModel?: string;
  message?: string;
}

export interface OutfitConstraints {
  occasion: Occasion;
  weather: Weather;
  preferredColors: string[];
  preferredStyle: string;
  preferences: string;
}

export interface OutfitSuggestion {
  itemIds: string[];
  title: string;
  description: string;
  tip: string;
  source: 'ai' | 'local';
  savedOutfitId?: string;
}

export interface ToastState {
  id: number;
  message: string;
  tone: 'default' | 'success' | 'error';
}
