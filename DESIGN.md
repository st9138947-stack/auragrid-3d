# Design Brief: AuraGrid 3D

## Visual Direction
Bold, dramatic premium tech showcase designed to wow hackathon judges. White base elevated with neon cyan-blue glows, electric red theft indicators, and strategic glassmorphism. High contrast, commanding visual presence with orchestrated animations. Maximum impact through precision and glow effects, not excess decoration.

## Typography
| Layer | Font | Usage |
|-------|------|-------|
| Display | Bricolage Grotesque | Headers, metric labels, section titles (bold weight emphasis) |
| Body | DM Sans | Body text, descriptions, UI labels |
| Mono | JetBrains Mono | Data values, timestamps, code snippets (glow effect on active) |

## Color Palette (Light Mode)
| Token | OKLCH | Purpose |
|-------|-------|---------|
| background | 0.99 0 0 | Pure white base |
| foreground | 0.12 0 0 | Deep charcoal text for max contrast |
| card | 0.985 0.01 0 | Near-white with subtle grey tint for depth |
| primary | 0.62 0.27 264 | Vivid cyan-blue — buttons, active states, glow accents |
| accent | 0.65 0.28 284 | Brighter cyan for premium highlights |
| destructive | 0.52 0.29 16 | Electric red — theft/alert indicators (high chroma) |
| border | 0.85 0.02 0 | Light grey dividers and card edges |
| ai | 0.62 0.28 292 | Electric purple — AI predictions & confidence scores |
| chart-1 | 0.65 0.28 284 | Cyan data metrics |
| chart-2 | 0.52 0.29 16 | Red theft data |

## Elevation & Depth
| Level | Surface | Application |
|-------|---------|-------------|
| 0 | bg-background | Page base, 3D canvas |
| 1 | card + glow-subtle shadow | Metric panels, base cards |
| 2 | shadow-glow-primary | Active elements, elevated focus |
| 3 | shadow-glow-accent | Hover state, premium elevation |

## Structural Zones
| Zone | Background | Treatment | Glow Effect |
|------|-----------|-----------|-------------|
| Header | white | border-b with thin accent line | Subtle glow on navigation |
| 3D Canvas | white | full viewport | Glow around transformer hero |
| Metric Cards | near-white | left cyan border + glow | glow-primary on hover |
| Alert Panel | near-white | border | Red theft-alert glow pulsing |
| Primary Buttons | cyan | rounded-md | glow-primary shadow base + hover boost |
| Theft Indicator | red | badge | Pulsing theft-alert glow (20-30px radius) |

## Component Patterns
- **Metric Card**: `p-4 rounded-lg bg-card border border-l-4 border-l-primary shadow-glow-subtle transition-glow hover:shadow-glow-primary float-up` — left cyan border, subtle glow, floating animation
- **Alert Badge**: `px-3 py-1 rounded-full text-xs font-mono font-semibold theft-indicator` — red badge, pulsing red halo
- **Primary Button**: `bg-primary text-primary-foreground rounded-md px-4 py-2 btn-primary` — cyan bg, glow shadow, transition
- **Card Glass**: `bg-card/80 backdrop-blur-md border border-border shadow-glow-subtle` — frosted glass overlay effect
- **Theft Indicator**: `theft-indicator` — pulsing red glow halo, 1s cycle, 20-40px shadow radius

## AI Monitor Patterns
- **AI Card**: `p-4 rounded-xl bg-card border border-ai/25 ai-card` — purple glow-ai shadow, animated on hover
- **AI Badge**: `px-3 py-1 rounded-full text-xs font-mono ai-badge` — purple background/border, indicates AI-driven metric
- **Confidence Meter**: `h-2 rounded-full bg-gradient-to-r from-ai to-accent confidence-fill` — animates from 0–100% fill
- **Pattern Flow**: SVG line animations with `pattern-flow` keyframe — visualizes data streaming through prediction pipeline
- **AI Pulse**: `ai-glow` class — subtle purple breathing glow on active AI processing elements

## Motion & Animation
| Animation | Duration | Purpose |
|-----------|----------|---------|
| glow-pulse | 2s | Active metric breathing cyan glow |
| theft-alert | 0.6s | Pulsing red halo on theft indicators |
| ai-pulse | 2s | Purple breathing glow on AI elements |
| pattern-flow | 3s | SVG stroke animation for prediction data flow |
| confidence-fill | 2.5s | Confidence meter fill-up animation |
| float-up | 3s | Subtle card levitation effect |
| reveal-fade | 0.5s | Smooth panel/overlay reveal |

## Spacing & Rhythm
- Grid base: 4px (Tailwind default)
- Card padding: 16px (p-4)
- Panel gap: 16px (gap-4)
- Glow radius: 16-40px (depends on emphasis level)
- Left accent border: 4px (primary cyan)
- AI accent border: 2px (electric purple)
- Animation cycle: 0.6-3s (theft alerts fast, floats slow)

## Signature Detail
Neon glow effects sparingly applied to create premium tech aesthetic — cyan glows on primary actions and active metrics, electric red halo pulsing on theft indicators, electric purple glows for AI predictions and model confidence, subtle floating animation on key cards, frosted glass overlays on modals. AI Monitor dashboard features prediction cards with animated confidence meters and pattern-flow visualizations. High contrast between white base and deep foreground text. Transitions orchestrated across glow, transform, and opacity. Clean grid with generous white space enhanced by strategic depth via glowing shadows.

## Constraints
- White background only (no dark base)
- Glow effects 12-40px blur radius (no harsh neon)
- Cyan primary glow for premium action elements
- Electric purple glow for AI-specific metrics and predictions
- Electric red pulsing glow (20-30px) for theft/destructive states
- Floating animation max 8px vertical range (subtle, not bouncy)
- Rounded corners: 0px sharp cards, 8px standard, 12px soft accents, full badges
- Minimum AA+ contrast on all text (0.12 foreground on 0.99 background)
- All transitions use cubic-bezier(0.4, 0, 0.2, 1) for consistent feel
- Glassmorphism only on modals/overlays (card/80 + backdrop-blur-md)
- AI elements use purple/violet primary accent to differentiate from theft (red) and primary (cyan)
