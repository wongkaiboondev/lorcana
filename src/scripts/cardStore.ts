import type { Card, FilterState, SetInfo } from '../types/card';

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

  // Setters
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

  // Getters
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

  // Get unique values for filters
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

  getUniqueSets(): SetInfo[] {
    const setsMap = new Map<string, SetInfo>();
    this.cards.forEach((card) => {
      if (card.Set_Name && card.Set_Num !== undefined) {
        if (!setsMap.has(card.Set_Name)) {
          setsMap.set(card.Set_Name, { num: card.Set_Num, name: card.Set_Name });
        }
      }
    });
    return Array.from(setsMap.values()).sort((a, b) => a.num - b.num);
  }

  // Subscription
  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((fn) => fn());
  }

  private matchesFilters(card: Card): boolean {
    const { search, colors, type, rarity, set } = this.filters;

    // Search filter
    if (search && card.Name && !card.Name.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }

    // Color filter - card must contain ANY of the selected colors
    if (colors.length > 0) {
      if (!card.Color) return false;
      const cardColors = card.Color.split(',').map((c) => c.trim().toLowerCase());
      const anyColorMatches = colors.some((selected) =>
        cardColors.includes(selected.toLowerCase())
      );
      if (!anyColorMatches) return false;
    }

    // Type filter
    if (type && card.Type !== type) {
      return false;
    }

    // Rarity filter
    if (rarity && card.Rarity !== rarity) {
      return false;
    }

    // Set filter
    if (set && card.Set_Name !== set) {
      return false;
    }

    return true;
  }
}

// Singleton instance
export const store = new CardStore();
