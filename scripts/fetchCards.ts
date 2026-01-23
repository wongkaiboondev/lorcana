/**
 * Script to fetch latest Lorcana cards from the API and update the local JSON file
 * Run with: npx tsx scripts/fetchCards.ts
 */

import { writeFileSync } from 'fs';
import { join } from 'path';

interface ApiCard {
  Artist: string;
  Set_Name: string;
  Classifications?: string;
  Date_Added: string;
  Set_Num: number;
  Color: string;
  Gamemode: string;
  Franchise: string;
  Image: string;
  Cost: number;
  Inkable: boolean;
  Name: string;
  Type: string;
  Lore?: number;
  Rarity: string;
  Flavor_Text?: string;
  Unique_ID: string;
  Card_Num: number;
  Body_Text?: string;
  Willpower?: number;
  Date_Modified: string;
  Strength?: number;
  Set_ID: string;
  Abilities?: string;
}

const API_URL = 'https://api.lorcana-api.com/bulk/cards';
const OUTPUT_PATH = join(process.cwd(), 'public/data/lorcana_cards.json');

async function fetchAllCards(): Promise<ApiCard[]> {
  console.log('Fetching cards from Lorcana API...');

  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status} ${response.statusText}`);
  }

  const cards: ApiCard[] = await response.json();
  console.log(`Fetched ${cards.length} cards`);

  return cards;
}

function sortCards(cards: ApiCard[]): ApiCard[] {
  return cards.sort((a, b) => {
    // Sort by Set_Num first, then by Card_Num
    if (a.Set_Num !== b.Set_Num) {
      return a.Set_Num - b.Set_Num;
    }
    return a.Card_Num - b.Card_Num;
  });
}

async function main(): Promise<void> {
  try {
    const cards = await fetchAllCards();
    const sortedCards = sortCards(cards);

    writeFileSync(OUTPUT_PATH, JSON.stringify(sortedCards, null, 2));

    console.log(`Successfully saved ${sortedCards.length} cards to ${OUTPUT_PATH}`);
  } catch (error) {
    console.error('Error fetching cards:', error);
    process.exit(1);
  }
}

main();
