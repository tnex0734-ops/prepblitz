---
name: PrepBlitz Design Tokens v2
description: Editorial typographic design system — crimson accent, deep black-rose bg, flat borders, ghost text
type: design
---
## Color Palette
- Background: #0F0A0C (dark) / #F5F5F5 (light) — HSL vars in index.css
- Primary accent: #E11D48 (Vivid Crimson) — `--primary: 347 77% 50%`
- Text: Pure white in dark, near-black in light
- Borders: 1px solid white/8% (dark) or black/10% (light)

## Typography
- Font: Inter (400-900) + JetBrains Mono for timers
- Stats: `text-stat` — 56px, black weight, italic, -0.04em tracking
- Ghost text: 120px, 3% opacity, italic, absolute positioned watermarks
- Headings: tracking-tighter, no shadows
- Micro: 12px, uppercase, 0.06em letter-spacing

## Layout
- Dashboard: Two-column grid (60/40 on lg, stacked on mobile)
- Cards: Flat, 1px borders, rounded-lg, no neumorphism
- No box shadows, no gradients on cards

## Animation
- CTA pulse: `animate-pulse-cta` on Start Session button
- No bounce/elastic — controlled easing only
