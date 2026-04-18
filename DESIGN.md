# Design Brief: AuraGrid 3D

## Visual Direction
Clean professional tech with precision details. White base with electric cyan-blue (#0094FF equivalent) as primary accent used sparingly. Premium card-based layout, refined minimalism over glassmorphism. Optimized for hackathon judges — impressive without excess decoration.

## Typography
| Layer | Font | Usage |
|-------|------|-------|
| Display | Bricolage Grotesque | Headers, metric labels, section titles |
| Body | DM Sans | Body text, descriptions, UI labels |
| Mono | JetBrains Mono | Data values, timestamps, code snippets |

## Color Palette (Light Mode)
| Token | OKLCH | Purpose |
|-------|-------|---------|
| background | 0.99 0 0 | Main page base (white) |
| foreground | 0.15 0 0 | Primary text (dark charcoal) |
| card | 0.99 0 0 | Card surfaces (white with border) |
| primary | 0.62 0.23 262 | Electric cyan-blue accent, buttons |
| accent | 0.62 0.23 262 | Highlights, active states, data accents |
| destructive | 0.55 0.22 25 | Alert red for theft detection |
| border | 0.88 0 0 | Subtle grey dividers, card edges |
| chart-1 | 0.62 0.23 262 | Cyan data (primary metric) |
| chart-2 | 0.55 0.22 25 | Red data (theft indicator) |

## Elevation & Depth
| Level | Surface | Application |
|-------|---------|-------------|
| 0 | bg-background | Page base, 3D canvas backdrop |
| 1 | card + border | Metric panels, sections, elevated surfaces |
| 2 | shadow-sm | Subtle lift, card depth |
| 3 | shadow-accent-focus | Active element emphasis |

## Structural Zones
| Zone | Background | Border | Notes |
|------|-----------|--------|-------|
| Header | white | border-b | Location display, thin cyan accent line |
| Canvas | white | none | Full 3D WebGL transformer + orbiting meters |
| Cards | white | primary accent (left edge) | Metric panels with left cyan border |
| Sidebar | light grey (0.96) | border | Navigation, secondary info |
| Alert Log | white | border | Red badges for theft, green for healthy |
| Buttons | primary cyan | none | CTA buttons, always primary color |

## Component Patterns
- **Metric Card**: `p-4 rounded-lg bg-card border border-border border-l-4 border-l-primary shadow-xs` — left cyan border for visual hierarchy
- **Alert Badge**: `px-3 py-1 rounded-full text-xs font-mono` — red bg for theft, green for normal
- **Primary Button**: `bg-primary text-primary-foreground shadow-accent-glow` — cyan background, white text
- **Data Accent**: `accent-cyan` — primary cyan bold text for active metric values
- **Status Pulse**: `pulse-primary` or `alert-pulse` — soft glow animation (not bright neon)

## Motion & Animation
| Animation | Duration | Purpose |
|-----------|----------|---------|
| accent-pulse | 2s infinite | Active metric breathing glow |
| alert-pulse | 0.8s infinite | Theft alert pulsing |
| slide-in | 0.3s ease-out | Alert/panel entry animation |
| transition-smooth | 0.3s | All interactive state changes |

## Spacing & Rhythm
- Grid base: 4px (Tailwind default)
- Card padding: 16px (p-4)
- Panel gap: 16px (gap-4)
- Header height: 56px
- Card border: 1px solid (0.88 lightness)
- Left accent border: 4px (primary cyan)

## Signature Detail
Electric cyan used sparingly — buttons, active states, left card border, data highlights. Red reserved for theft/destructive states. Subtle box-shadow depth via `shadow-xs/sm`, not glow effects. Clean grid-based layout with generous white space. Precision typography hierarchy via weight and size, not color. All interactions use `transition-smooth` for consistent feel.

## Constraints
- White backgrounds only — no dark surfaces
- Electric cyan primary accent used sparingly and intentionally
- Clean minimal shadows (0.08 opacity max) — no glow effects
- Rounded corners: 8px cards, 6px small buttons, full badges
- Text contrast always AA+ on white (0.15 dark text, 0.62 cyan)
- No gradients, no decorative filters
- Card elevation via border + soft shadow, not opacity/blur
