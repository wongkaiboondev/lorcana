# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm run dev          # Start development server at http://localhost:3000
npm run build        # Lint, format, type-check, then build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
npm run lint:fix     # Run ESLint with auto-fix
npm run format       # Format code with Prettier
npm run format:check # Check formatting without changing files
npm run check        # Run all checks (astro check + lint + format)
npm run fetch-cards  # Fetch latest card data from Lorcana API
```

## Coding Standards

### TypeScript Rules

- **No `any` types** - Always use proper types. Import from `src/types/card.ts`
- **Use the Card interface** - All card data must be typed with the `Card` interface
- **Prefer `const`** - Use `const` by default, `let` only when reassignment is needed
- **No `var`** - Never use `var`
- **Strict equality** - Always use `===` and `!==`, never `==` or `!=`

```typescript
// Good
import type { Card } from '../types/card';
const cards: Card[] = await response.json();

// Bad
let cards: any = await response.json();
```

### CSS Rules

- **Use CSS custom properties** - Define colors, spacing in `:root` variables
- **Prefer scoped styles** - Avoid `is:global` unless necessary for body/html styles
- **No magic numbers** - Use variables for repeated values
- **Mobile-first** - Write base styles first, then `@media (min-width:)` for larger screens

```css
/* Good */
.card {
  padding: var(--space-md);
  border-radius: var(--radius-md);
  color: var(--color-text);
}

/* Bad */
.card {
  padding: 16px;
  border-radius: 8px;
  color: #1e3a8a;
}
```

### Component Guidelines

- **Single responsibility** - Each component should do one thing well
- **Props interface** - Define TypeScript interface for component props
- **Semantic HTML** - Use appropriate HTML elements (`button`, `nav`, `main`, etc.)
- **Accessibility** - Include `aria-label` for interactive elements without visible text

### File Organization

```
src/
├── components/     # Astro components
├── layouts/        # Page layouts
├── pages/          # Route pages
├── scripts/        # Client-side TypeScript modules
├── styles/         # Global CSS files
└── types/          # TypeScript interfaces

scripts/            # Build/CLI scripts (Node.js)
```

### Naming Conventions

- **Files**: PascalCase for components (`CardViewer.astro`), camelCase for utilities (`filterCards.ts`)
- **CSS classes**: kebab-case (`card-grid`, `filter-section`)
- **TypeScript**: PascalCase for types/interfaces, camelCase for variables/functions
- **Constants**: SCREAMING_SNAKE_CASE for true constants (`MAX_CARDS_PER_PAGE`)

## Architecture

This is an Astro static site for browsing Disney Lorcana trading cards. The app fetches card data from a JSON file at runtime and provides client-side filtering/search with infinite scroll.

### Key Files

**Components:**
- `src/components/CardViewer.astro` - Main orchestrator component, composes Sidebar, CardGrid, CardModal, and handles all client-side interactivity
- `src/components/CardGrid.astro` - Card grid layout with responsive columns and loading states
- `src/components/CardModal.astro` - Modal for displaying card details
- `src/components/Sidebar/Sidebar.astro` - Filter sidebar container
- `src/components/Sidebar/SearchBar.astro` - Search input component
- `src/components/Sidebar/SelectFilter.astro` - Reusable dropdown filter
- `src/components/Sidebar/ColorFilter.astro` - Color checkbox filter (max 2 colors)
- `src/components/DarkModeToggle.astro` - Dark/light mode toggle button

**Scripts:**
- `src/scripts/cardStore.ts` - Central state management for cards and filters (pub/sub pattern)
- `src/scripts/lazyLoad.ts` - IntersectionObserver-based image lazy loading
- `scripts/fetchCards.ts` - Node.js script to fetch card data from Lorcana API

**Other:**
- `src/layouts/Layout.astro` - Base HTML layout with global CSS variables
- `src/pages/index.astro` - Single page that composes Layout and CardViewer
- `src/styles/theme.css` - CSS custom properties for theming
- `src/styles/global.css` - Global styles and resets
- `src/types/card.ts` - TypeScript interfaces for Card and related types
- `src/constants.ts` - Shared constants
- `public/data/lorcana_cards.json` - Card data source (fetched at runtime via `/data/lorcana_cards.json`)

### Data Model

Cards have these properties:

**Core:** `Name`, `Color` (comma-separated for multi-color), `Type`, `Rarity`, `Cost`, `Inkable`

**Stats:** `Strength`, `Willpower`, `Lore`

**Text:** `Body_Text`, `Flavor_Text`, `Classifications`

**Set Info:** `Set_Name`, `Set_Num`, `Set_ID`, `Card_Num`, `Unique_ID`

**Meta:** `Image`, `Artist`, `Franchise`, `Gamemode`, `Date_Added`, `Date_Modified`

### Client-Side Pattern

The app uses a centralized store (`cardStore.ts`) with pub/sub for state management:

1. **Initialization** - Fetch JSON on DOMContentLoaded, populate store
2. **Store subscription** - Components subscribe to store changes
3. **Filtering** - Store filters cards based on search/filter state
4. **Infinite scroll** - Cards render in batches of 50, more load as user scrolls
5. **Lazy loading** - Images load via IntersectionObserver when entering viewport

Port configuration is in `astro.config.mjs`.

### Performance Patterns

- **Infinite scroll pagination** - Only 50 card DOM elements rendered initially, more added on scroll
- **Image lazy loading** - Images use `data-src` and load when visible (200px margin)
- **Skeleton placeholders** - Card wrappers show pulse animation until image loads
