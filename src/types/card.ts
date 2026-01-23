/**
 * Represents a Lorcana trading card
 */
export interface Card {
  // Core properties
  Name: string;
  Color: string; // Can be comma-separated for multi-color cards (e.g., "Ruby, Amber")
  Type: string;
  Rarity: string;
  Cost: number;
  Inkable: boolean;

  // Stats (optional - not all card types have these)
  Strength?: number;
  Willpower?: number;
  Lore?: number;

  // Text content
  Body_Text?: string;
  Flavor_Text?: string;
  Classifications?: string;

  // Set information
  Set_Name: string;
  Set_Num: number;
  Set_ID: string;
  Card_Num: number;
  Unique_ID: string;

  // Metadata
  Image: string;
  Artist: string;
  Franchise: string;
  Gamemode: string;
  Date_Added: string;
  Date_Modified: string;
}

/**
 * Filter state for card search/filtering
 */
export interface FilterState {
  search: string;
  colors: string[];
  type: string;
  rarity: string;
  set: string;
}

/**
 * Set information for dropdown population
 */
export interface SetInfo {
  num: number;
  name: string;
}
