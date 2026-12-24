# Apna Salon — Design System

## 1. Brand Aesthetic Direction
**Theme**: Editorial Warm Luxury — inspired by high-fashion lookbooks and architectural hospitality spaces.
**Core Principles**: Intentional whitespace, tactile warmth, disciplined typography, zero generic AI gradients, zero glowing orbs, zero cluttered card grids.

## 2. Color Palette
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-ivory` | `#FAF7F2` | Primary page background (warm ivory) |
| `--bg-linen` | `#F3EDE3` | Secondary alternating section background |
| `--bg-surface` | `#FFFFFF` | Elevated surfaces, booking panels, admin cards |
| `--text-espresso` | `#1E1815` | Primary headings & high-contrast body text |
| `--text-umber` | `#52463E` | Secondary body copy & descriptions |
| `--text-muted` | `#7E7066` | Captions, metadata, subtle labels |
| `--accent-champagne` | `#C6A47E` | Primary brand accent, borders, active indicators |
| `--accent-champagne-deep` | `#A68259` | Hover states, editorial rules |
| `--espresso-deep` | `#15110F` | Dark footer, cinematic panels, primary CTA background |
| `--border-hairline` | `#E5DDD2` | Subtle 1px dividers and editorial table rules |
| `--status-confirmed` | `#2F5E4E` | Confirmed appointment / active status |
| `--status-pending` | `#9A6B2F` | Pending approval status |
| `--status-cancelled` | `#8F3A3A` | Cancelled / destructive action |

## 3. Typography
- **Display Serif**: `Cormorant Garamond` (weights 400, 500, 600, 700 + italic)
  - Used for hero headlines, section titles, editorial quotes, and monogram accents.
  - Tighter tracking (`-0.02em`) on large display sizes (`clamp(2.5rem, 5vw, 4.75rem)`).
- **UI & Body Sans-Serif**: `Plus Jakarta Sans` (weights 400, 500, 600, 700)
  - Used for navigation, pricing tables, booking forms, and the high-density admin dashboard.
- **Uppercase Micro-Labels**: `0.75rem` (12px), `letter-spacing: 0.16em`, `font-weight: 600`, `text-transform: uppercase`.

## 4. Spacing, Borders & Radius
- **Spacing Scale**: `4px` base unit (`4, 8, 12, 16, 24, 32, 48, 64, 96, 128`).
- **Section Rhythm**: Generous vertical padding (`py-20 lg:py-28`) on public editorial sections; compact spacing (`p-4` / `p-5`) in `/admin` for information density.
- **Radius System**:
  - Public editorial buttons & inputs: `2px` (`rounded-xs`) or pill (`rounded-full`) for filter chips.
  - Public editorial images: sharp `0px` or subtle `4px` (`rounded-sm`) for a print-magazine feel.
  - Admin controls: `6px` (`rounded-md`) for crisp SaaS clarity.

## 5. Button System
- **Primary**: Deep Espresso `#15110F` background, Warm Ivory `#FAF7F2` text, subtle champagne border hover.
- **Secondary / Outline**: Transparent background, `1px solid #1E1815`, transitions to Espresso fill on hover.
- **Accent**: Muted Champagne `#C6A47E` fill with `#15110F` text for high-priority booking actions on dark backgrounds.

## 6. Cinematic Opening Experience ("Step Into Apna Salon")
- **Scene 1 (0.0s – 1.2s)**: Full-screen warm espresso/ivory architectural frame with the Apna Salon SVG monogram drawing in smoothly.
- **Scene 2 (1.2s – 2.4s)**: Two symmetrical architectural panels part gently from the center (like salon doors opening), revealing a warm-toned salon interior vignette with a subtle 1.05 -> 1.00 camera settle.
- **Scene 3 (2.4s – 3.0s)**: Smooth cross-dissolve into the live Homepage Hero, animating the display headline and booking CTA into focus.
- **Accessibility**: Visible `Skip Intro` button at top-right, `sessionStorage` once-per-session playback, and immediate bypass when `prefers-reduced-motion: reduce` is active.
