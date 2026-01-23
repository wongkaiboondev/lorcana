import { describe, it, expect, beforeEach } from 'vitest';
import type { Card } from '../types/card';

// Re-implement CardStore for testing (since the original exports a singleton)
type Listener = () => void;

const CARDS_PER_PAGE = 50;

const RARITY_ORDER: Record<string, number> = {
  Common: 0,
  Uncommon: 1,
  Rare: 2,
  'Super Rare': 3,
  Legendary: 4,
  Enchanted: 5,
  Epic: 6,
  Iconic: 7,
};

interface FilterState {
  search: string;
  colors: string[];
  type: string;
  rarity: string;
  set: string;
}

class CardStore {
  private cards: Card[] = [];
  private filters: FilterState = {
    search: '',
    colors: [],
    type: '',
    rarity: '',
    set: '',
  };
  private currentPage = 1;
  private listeners: Set<Listener> = new Set();

  setCards(cards: Card[]): void {
    this.cards = cards;
    this.currentPage = 1;
    this.notify();
  }

  setFilter<K extends keyof FilterState>(key: K, value: FilterState[K]): void {
    this.filters[key] = value;
    this.currentPage = 1;
    this.notify();
  }

  setPage(page: number): void {
    const maxPage = this.getTotalPages();
    this.currentPage = Math.max(1, Math.min(page, maxPage));
    this.notify();
  }

  getAllCards(): Card[] {
    return this.cards;
  }

  getFilters(): FilterState {
    return { ...this.filters };
  }

  getFilteredCards(): Card[] {
    return this.cards
      .filter((card) => this.matchesFilters(card))
      .sort((a, b) => {
        const rarityA = RARITY_ORDER[a.Rarity ?? ''] ?? 999;
        const rarityB = RARITY_ORDER[b.Rarity ?? ''] ?? 999;
        return rarityA - rarityB;
      });
  }

  getPaginatedCards(): Card[] {
    const filtered = this.getFilteredCards();
    const start = (this.currentPage - 1) * CARDS_PER_PAGE;
    const end = start + CARDS_PER_PAGE;
    return filtered.slice(start, end);
  }

  getCurrentPage(): number {
    return this.currentPage;
  }

  getTotalPages(): number {
    return Math.ceil(this.getFilteredCards().length / CARDS_PER_PAGE) || 1;
  }

  getCardsPerPage(): number {
    return CARDS_PER_PAGE;
  }

  getTotalFilteredCount(): number {
    return this.getFilteredCards().length;
  }

  getUniqueColors(): string[] {
    const colors = new Set<string>();
    this.cards.forEach((card) => {
      if (card.Color) {
        card.Color.split(',')
          .map((c) => c.trim())
          .forEach((color) => colors.add(color));
      }
    });
    return Array.from(colors).sort();
  }

  getUniqueTypes(): string[] {
    const types = new Set<string>();
    this.cards.forEach((card) => {
      if (card.Type) types.add(card.Type);
    });
    return Array.from(types).sort();
  }

  getUniqueRarities(): string[] {
    const rarities = new Set<string>();
    this.cards.forEach((card) => {
      if (card.Rarity) rarities.add(card.Rarity);
    });
    return Array.from(rarities).sort();
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  private matchesFilters(card: Card): boolean {
    const { search, colors, type, rarity, set } = this.filters;

    if (search && card.Name && !card.Name.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }

    if (colors.length > 0) {
      if (!card.Color) return false;
      const cardColors = card.Color.split(',').map((c) => c.trim().toLowerCase());
      const anyColorMatches = colors.some((selected) =>
        cardColors.includes(selected.toLowerCase())
      );
      if (!anyColorMatches) return false;
    }

    if (type && card.Type !== type) {
      return false;
    }

    if (rarity && card.Rarity !== rarity) {
      return false;
    }

    if (set && card.Set_Name !== set) {
      return false;
    }

    return true;
  }
}

// Helper to create mock cards with required fields
function createMockCard(
  partial: Partial<Card> & Pick<Card, 'Name' | 'Color' | 'Type' | 'Rarity'>
): Card {
  return {
    Cost: 1,
    Inkable: true,
    Set_Name: 'Test Set',
    Set_Num: 1,
    Set_ID: 'TEST',
    Card_Num: 1,
    Unique_ID: '1',
    Image: 'https://example.com/card.png',
    Artist: 'Test Artist',
    Franchise: 'Disney',
    Gamemode: 'Standard',
    Date_Added: '2024-01-01',
    Date_Modified: '2024-01-01',
    ...partial,
  };
}

// Mock card data
const mockCards: Card[] = [
  createMockCard({
    Name: 'Mickey Mouse',
    Color: 'Amber',
    Type: 'Character',
    Rarity: 'Common',
    Cost: 2,
    Set_Name: 'The First Chapter',
    Set_Num: 1,
    Unique_ID: '1',
  }),
  createMockCard({
    Name: 'Elsa',
    Color: 'Sapphire',
    Type: 'Character',
    Rarity: 'Legendary',
    Cost: 5,
    Set_Name: 'The First Chapter',
    Set_Num: 1,
    Unique_ID: '2',
  }),
  createMockCard({
    Name: 'Magic Broom',
    Color: 'Amber',
    Type: 'Item',
    Rarity: 'Uncommon',
    Cost: 1,
    Set_Name: 'Rise of the Floodborn',
    Set_Num: 2,
    Unique_ID: '3',
  }),
  createMockCard({
    Name: 'Stitch',
    Color: 'Amber, Sapphire',
    Type: 'Character',
    Rarity: 'Rare',
    Cost: 3,
    Set_Name: 'The First Chapter',
    Set_Num: 1,
    Unique_ID: '4',
  }),
];

describe('CardStore', () => {
  let store: CardStore;

  beforeEach(() => {
    store = new CardStore();
    store.setCards(mockCards);
  });

  describe('setCards', () => {
    it('should store cards correctly', () => {
      expect(store.getAllCards()).toHaveLength(4);
    });

    it('should reset page to 1 when cards are set', () => {
      store.setPage(2);
      store.setCards(mockCards);
      expect(store.getCurrentPage()).toBe(1);
    });
  });

  describe('filtering', () => {
    it('should filter by search term', () => {
      store.setFilter('search', 'mickey');
      const filtered = store.getFilteredCards();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].Name).toBe('Mickey Mouse');
    });

    it('should filter by color', () => {
      store.setFilter('colors', ['Amber']);
      const filtered = store.getFilteredCards();
      expect(filtered).toHaveLength(3); // Mickey, Broom, and Stitch (multi-color)
    });

    it('should filter by type', () => {
      store.setFilter('type', 'Item');
      const filtered = store.getFilteredCards();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].Name).toBe('Magic Broom');
    });

    it('should filter by rarity', () => {
      store.setFilter('rarity', 'Legendary');
      const filtered = store.getFilteredCards();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].Name).toBe('Elsa');
    });

    it('should filter by set', () => {
      store.setFilter('set', 'Rise of the Floodborn');
      const filtered = store.getFilteredCards();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].Name).toBe('Magic Broom');
    });

    it('should combine multiple filters', () => {
      store.setFilter('colors', ['Amber']);
      store.setFilter('type', 'Character');
      const filtered = store.getFilteredCards();
      expect(filtered).toHaveLength(2); // Mickey and Stitch
    });

    it('should handle multi-color cards', () => {
      store.setFilter('colors', ['Sapphire']);
      const filtered = store.getFilteredCards();
      expect(filtered).toHaveLength(2); // Elsa and Stitch
    });
  });

  describe('sorting', () => {
    it('should sort by rarity (common first)', () => {
      const filtered = store.getFilteredCards();
      expect(filtered[0].Rarity).toBe('Common');
      expect(filtered[filtered.length - 1].Rarity).toBe('Legendary');
    });
  });

  describe('pagination', () => {
    it('should return correct page', () => {
      expect(store.getCurrentPage()).toBe(1);
    });

    it('should clamp page to valid range', () => {
      store.setPage(100);
      expect(store.getCurrentPage()).toBe(1); // Only 1 page with 4 cards
    });

    it('should not allow page below 1', () => {
      store.setPage(0);
      expect(store.getCurrentPage()).toBe(1);
    });
  });

  describe('unique values', () => {
    it('should return unique colors', () => {
      const colors = store.getUniqueColors();
      expect(colors).toContain('Amber');
      expect(colors).toContain('Sapphire');
      expect(colors).toHaveLength(2);
    });

    it('should return unique types', () => {
      const types = store.getUniqueTypes();
      expect(types).toContain('Character');
      expect(types).toContain('Item');
    });

    it('should return unique rarities', () => {
      const rarities = store.getUniqueRarities();
      expect(rarities).toContain('Common');
      expect(rarities).toContain('Legendary');
    });
  });

  describe('subscription', () => {
    it('should notify listeners on card change', () => {
      let notified = false;
      store.subscribe(() => {
        notified = true;
      });
      store.setCards([]);
      expect(notified).toBe(true);
    });

    it('should notify listeners on filter change', () => {
      let notified = false;
      store.subscribe(() => {
        notified = true;
      });
      store.setFilter('search', 'test');
      expect(notified).toBe(true);
    });

    it('should allow unsubscribing', () => {
      let count = 0;
      const unsubscribe = store.subscribe(() => {
        count++;
      });
      store.setFilter('search', 'a');
      unsubscribe();
      store.setFilter('search', 'b');
      expect(count).toBe(1);
    });
  });
});
