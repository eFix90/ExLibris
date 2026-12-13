export type Language = 'de' | 'en';

export type AppThemeId = 'parchment' | 'forest' | 'midnight' | 'espresso' | 'blossom';

export type ShelfType = 'cozy' | 'classic' | 'library';

export type ShelfMaterial =
  | 'oak'
  | 'walnut'
  | 'birch'
  | 'obsidian'
  | 'sage'
  | 'terracotta'
  | 'marble';

export type WallStyle =
  | 'plaster'
  | 'botanical'
  | 'brick'
  | 'starry'
  | 'linen'
  | 'cozyLights';

export type ReadingStatus = 'unread' | 'reading' | 'finished';

export type SpineTexture = 'matte' | 'linen' | 'leather' | 'glossy' | 'vintage';

export type SpineFont = 'serif' | 'sans' | 'display' | 'classic';

export type SpineBadge = 'none' | 'star' | 'heart' | 'bookmark' | 'ribbon';

export interface SpineStyle {
  backgroundColor: string;
  accentColor: string;
  textColor: string;
  texture: SpineTexture;
  font: SpineFont;
  thicknessFactor: number; // 0.7 to 1.4 multiplier
  heightFactor: number; // 0.85 to 1.12 multiplier
  badge: SpineBadge;
  goldBands: boolean;
  tilt: number; // subtle -3 to 3 deg
}

export interface Book {
  id: string;
  isbn: string;
  title: string;
  subtitle?: string;
  authors: string[];
  publisher?: string;
  publishedYear?: string;
  pageCount: number;
  description?: string;
  descriptionSource?: string;
  authorBio?: string;
  authorBioSource?: string;
  categories: string[];
  coverUrl?: string;
  language?: string;
  readingStatus: ReadingStatus;
  readingProgress: number; // 0..100
  rating: number; // 0..5
  isFavorite?: boolean;
  notes: string;
  shelfName: string;
  isPrivate: boolean;
  addedAt: string;
  spine: SpineStyle;
}

export type DecorationKind =
  | 'pothos'
  | 'cactus'
  | 'monstera'
  | 'bonsai'
  | 'succulent'
  | 'flowerVase'
  | 'candle'
  | 'mug'
  | 'teapot'
  | 'lamp'
  | 'vinyl'
  | 'snowglobe'
  | 'crystal'
  | 'cat'
  | 'fox'
  | 'owl'
  | 'dragon'
  | 'globe'
  | 'hourglass'
  | 'bookendBrass'
  | 'stackedBooks'
  | 'frame'
  | 'glasses'
  | 'quill'
  | 'camera'
  | 'compass';

export interface ShelfDecoration {
  id: string;
  kind: DecorationKind;
  shelfRow: number; // 0-based shelf row index
  /**
   * 0 = before first book, 1 = after 1st book, ... , 999 = far right after last book.
   * Legacy `position` is still supported as fallback.
   */
  slotIndex?: number;
  position: 'left' | 'right' | 'between';
  afterBookIndex?: number;
}

export interface ShelfCustomization {
  shelfType: ShelfType;
  material: ShelfMaterial;
  wallStyle: WallStyle;
  showFairyLights: boolean;
  showBookends: boolean;
  spineDirection: 'bottom-up' | 'top-down';
  decorations: ShelfDecoration[];
}

export interface UserProfile {
  uid: string;
  displayName: string;
  bio: string;
  userCode: string; // e.g. EXL-7K9M
  avatarEmoji: string;
  avatarColor: string;
  isPublicProfile: boolean;
  readingGoalPerYear: number;
  shelfCustomization: ShelfCustomization;
}

export interface FriendProfile {
  uid: string;
  displayName: string;
  bio: string;
  userCode: string;
  avatarEmoji: string;
  avatarColor: string;
  status: 'accepted' | 'pending';
  isDemo?: boolean;
  shelfCustomization: ShelfCustomization;
  books: Book[];
}

export type SortOption =
  | 'recent'
  | 'title'
  | 'author'
  | 'color'
  | 'pages'
  | 'rating';

export type NavTab = 'shelf' | 'scan' | 'friends' | 'studio';
