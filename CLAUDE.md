# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

```bash
npm run dev      # Start development server at http://localhost:3000
npm run build    # Build for production (static site output)
npm run preview  # Preview production build
```

## Architecture

This is an Astro static site for browsing Disney Lorcana trading cards. The app fetches card data from a JSON file at runtime and provides client-side filtering/search.

### Key Files

- `src/components/CardViewer.astro` - Main component containing all UI, styles, and client-side JavaScript for card display, filtering, search, and modal functionality
- `src/layouts/Layout.astro` - Base HTML layout with global CSS variables
- `src/pages/index.astro` - Single page that composes Layout and CardViewer
- `public/data/lorcana_cards.json` - Card data source (fetched at runtime via `/data/lorcana_cards.json`)

### Data Model

Cards have these properties: `Name`, `Color` (can be comma-separated for multi-color), `Type`, `Rarity`, `Set_Name`, `Set_Num`, `Image`

### Client-Side Pattern

All interactivity is in a `<script>` block within `CardViewer.astro`. The pattern is:
1. Fetch JSON on DOMContentLoaded
2. Populate filter dropdowns from card data
3. Filter cards client-side based on search/filters
4. Re-render card grid on filter changes

Port configuration is in `astro.config.mjs`.
