/**
 * Shared constants across components
 */

// Fallback image for cards with missing or broken images
export const FALLBACK_IMAGE =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="560"%3E%3Crect fill="%23e0e0e0" width="400" height="560"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" fill="%23999" font-size="16" font-family="Arial"%3ENo Image%3C/text%3E%3C/svg%3E';

// Disney Lorcana logo URL
export const LOGO_URL = 'https://www.disneylorcana.com/_nuxt/logo-br-2x.Sweb4xgr.png';

// Color gradients for Lorcana ink colors
export const COLOR_GRADIENTS: Record<string, string> = {
  amber: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
  amethyst: 'linear-gradient(135deg, #a855f7 0%, #7c3aed 100%)',
  emerald: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  ruby: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
  sapphire: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
  steel: 'linear-gradient(135deg, #6b7280 0%, #4b5563 100%)',
};

// Rarity ordering for sorting (lower = more common)
export const RARITY_ORDER: Record<string, number> = {
  Common: 0,
  Uncommon: 1,
  Rare: 2,
  'Super Rare': 3,
  Legendary: 4,
  Enchanted: 5,
  Epic: 6,
  Iconic: 7,
};

// Sort options
export const SORT_OPTIONS = ['rarity', 'name', 'cost', 'dateAdded'] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

// Cards per page for pagination
export const CARDS_PER_PAGE = 50;

// Debounce delay for search input (ms)
export const SEARCH_DEBOUNCE_MS = 300;

// Type display name mappings
export const TYPE_DISPLAY_NAMES: Record<string, string> = {
  'Action - Song': 'Song',
};
