# Kairox Reference Website Audit & Arche Design Translation (`docs/KAIROX_DESIGN_AUDIT.md`)

**Inspected Reference:** `https://kairoxx.framer.website/`  
**Audit Method:** Live headless Chrome inspection via Chrome DevTools MCP (`get_css_styles`, `take_snapshot`, `list_network_requests`, `click`, `hover`, `fill_form`, `emulate`, and screenshot inspection across desktop, tablet, and mobile viewports).  
**Inspected Routes:**
1. `https://kairoxx.framer.website/`
2. `https://kairoxx.framer.website/book-a-call` (including `#audit` and `#build` hash states)
3. `https://kairoxx.framer.website/privacy`
4. `https://kairoxx.framer.website/terms`

*(Note: `chrome_devtools/evaluate_script` was disabled by environment policy during the audit; all styles, tokens, DOM tree data, network asset metadata, and interaction results were verified directly via DevTools CSS inspection, accessibility snapshots, network requests, and full-page screenshots.)*

---

## 1. Visual & Design Token System Observed

### Surface & Border Palette
| Role | Observed Token / Value | Usage |
|---|---|---|
| Light canvas | `#ffffff` (`rgb(255, 255, 255)`) | Navbar, Problem, Showcase, Process, Use Cases, Pricing, Footer |
| Soft surface | `#f5f5f6` | Secondary buttons, Process step chips, Carousel panel, FAQ background, Pricing header strip |
| Dark canvas | `#1c1c1e` (`rgb(28, 28, 30)`) | Dark capability & industry sections, Carousel arrow controls, Primary dark CTAs |
| Dark elevated surface | `#212123` | Capability cards & Audience cards on `#1c1c1e` canvas |
| Dark translucent tag | `rgba(255, 255, 255, 0.04)` (`#ffffff0a`) | Uppercase tag pills inside dark cards |
| Primary light hairline | `#eeeef0` | `1px` outer vertical container rails, section bottom dividers, input/card borders |
| Primary dark hairline | `rgba(255, 255, 255, 0.12)` (`#ffffff1f`) | `1px` structural lines inside Hero & dark sections |
| Muted neutral border | `#cfcfd2` | Subtle secondary strokes |
| Primary dark ink | `#1c1c1e` | Primary headings & dark controls |
| Muted dark ink | `rgba(28, 28, 30, 0.66)` | Paragraph copy & form labels |
| Subtle dark ink | `rgba(28, 28, 30, 0.40)` | Second-line muted headings & footer legal copy |
| Primary light ink | `#ffffff` | Headings & primary labels on dark surfaces |
| Muted light ink | `rgba(255, 255, 255, 0.70)` | Paragraphs on dark backgrounds |
| Diagonal light accents | `#b1715b` (warm copper), `#9fd0de` (cool ice-blue) | Hero, Final CTA banner, `/book-a-call` left rail, highlighted Pricing header |

### Typography (`Geist`, sans-serif)
Loaded cleanly with OpenType features (`font-feature-settings: "blwf", "cv03", "cv04", "cv09", "cv11"`) and antialiased smoothing:
- **H1:** `64px` / `70.4px` (`110%`), weight `400`, letter-spacing `-0.045em` (`-2.88px`) on desktop (`> 809px`); scales to `38px` / `41.8px`, letter-spacing `-0.045em` (`-1.71px`) on tablet/mobile (`<= 809px`).
- **H2:** `40px` / `44px` (`110%`), weight `400`, letter-spacing `-0.035em` (`-1.4px`), switching cleanly to `30px`–`32px` on narrow viewports.
- **H3:** `26px` / `31.2px` (`120%`), weight `400`, letter-spacing `-0.03em` (`-0.78px`).
- **Body:** `16px` / `24px` (`150%`), weight `400`, letter-spacing `-0.01em` (`-0.16px`).
- **Card Titles / Emphasized Body:** `16px` / `24px`, weight `500`, letter-spacing `-0.01em`.
- **Nav Links / Button Labels:** `14px` / `21.98px` (`157%`), weight `500`, letter-spacing `-0.01em`.
- **Micro Badges / Category Tags:** `12px` / `15.6px` (`130%`), weight `500`, `text-transform: uppercase`, `letter-spacing: 0.02em`.

### Architectural Grid & Components
- **Container Framing (`1440px` desktop):** Outer `40px` left/right gutters frame a `1360px` architectural grid bounded by continuous `1px` vertical rules (`#eeeef0` on light, `#ffffff1f` on dark). Inside sections use `64px` horizontal padding (`1232px` interior measure). Two-column panels span `644px` (`50%`); 4-column grids measure `270.5px` per column.
- **Split Pill + Square Arrow CTA:** Height `48px`, `gap: 0px`, inline-flex pair combining a `rounded-full` (`9999px`) text pill with an adjacent `48x48px` sharp `0px`-radius arrow (`→`) block. Hover shifts the arrow block subtly tighter against the pill (`translateX`) with crisp transition timing (`250ms cubic-bezier(0.22, 1, 0.36, 1)`).
- **Card System:** Sharp `0px` `border-radius`, zero drop-shadows (`box-shadow: none`), crisp `1px` borders and clear surface contrast (`#212123` on `#1c1c1e`, `#ffffff` on `#f5f5f6`).

---

## 2. Section-by-Section Breakdown (`https://kairoxx.framer.website/`)

1. **Navbar (`66px` desktop / `64px` mobile):** Sticky white bar with `1px solid #eeeef0` bottom rule; wordmark on the left, horizontal text nav links + light-gray `#f5f5f6` pill CTA on the right. Collapses below `810px` to wordmark + hamburger (`=`) toggle opening a full-width dropdown drawer with divider-separated links and a dark split CTA.
2. **Hero:** Framed within `1360px` vertical rails with an animated diagonal copper/ice-blue light-band shader on `#0a0a0c` and subtle internal hairline rules. Bottom/split composition places large `64px` two-line H1 + supporting copy + right/paired CTA (`#ffffff` pill + `→`).
3. **Marquee Ticker:** Light band beneath hero scrolling clean monochrome SVG marks inside a seamless horizontal loop. *(For Arche: adapted cleanly to show Arche pipeline capabilities & supported local/free stack badges rather than fake client logos.)*
4. **Founder Problem / Time-Lost Split:** H2 + concise intro above a bordered 2-column grid (`1px solid #eeeef0`): left shows an animated isometric stacked-layers SVG; right shows 4 bordered workflow rows + `#1c1c1e` dark total summary block.
5. **Workflows (`#1c1c1e` dark canvas):** Left sticky intro column paired with a `2x2` (adapted for Arche into 6 distinct capabilities) grid of `#212123` `0px`-radius cards featuring custom isometric line illustrations that animate on hover, concise copy, and 2 uppercase `#ffffff0a` tags.
6. **Showcase / Builder Advantage (`#ffffff` light canvas):** Split 2-column showcase pairing a crisp visual frame on the left with a two-tone H2 (`#1c1c1e` + `#1c1c1e66`), explanatory copy, two stat blocks, and dark split CTA on the right. *(For Arche: separated cleanly into Section 5 Product Showcase featuring an interactive Arche Lead Intelligence UI preview and Section 6 Founder Advantage.)*
7. **Process Timeline:** Two-tone H2 above a 4-column horizontal grid where each stage has a `#f5f5f6` uppercase badge, `1px` horizontal divider, `26px` H3 title, and concise description.
8. **Audience / Use-Case Categories (`#1c1c1e` dark canvas):** H2 header + `3x2` grid of `#212123` cards with a crisp `40x40` `#ffffff0a` icon tile, `26px` H3, bulleted use-cases, and uppercase tags.
9. **Carousel (`#ffffff` light canvas):** Top header with H2 and top-right `40x40px` `#1c1c1e` square `←` / `→` buttons (`0px` radius). Main `#f5f5f6` card splits copy/badges/metrics on the left from the visual panel on the right; switches to bottom dot indicators on `<= 809px`. *(For Arche: displays explicit `"ILLUSTRATIVE SCENARIO"` badges with workflow challenge, AI step, and human-approved outcome—zero invented customer quotes.)*
10. **Pricing (`#ffffff` light canvas):** Centered two-tone H2 + bordered cards with header strip (`#f5f5f6` standard vs. diagonal shader + `MOST CHOSEN` dark badge for highlighted tier), concise deliverable list, and full-width split CTA linking to `/book-a-demo#<tier>`. *(For Arche: 3 configurable tiers—Starter, Founder, Teams—with `"Coming soon"` / `"Contact us"` rather than unconfirmed prices.)*
11. **FAQ (`#f5f5f6` soft canvas):** Left sticky intro (`Questions, answered.`) + contact note; Right stack of `#ffffff` bordered rows with multi-open `+`/`−` toggle and crisp vertical reveal.
12. **Final CTA Banner:** Full-width (`1360px` rails) diagonal copper/steel light-band shader banner with large white H2, subtext, and white split CTA (`#ffffff`).
13. **Footer (`#ffffff` canvas):** Multi-column top navigation & contact block (`MENU`, `PRODUCT`, inquiry prompt), oversized architectural wordmark SVG row paired with product summary, and bottom copyright/legal bar (`Privacy Policy`, `Terms of Service`).

---

## 3. Interactions & Responsive Findings

- **Anchor Scrolling:** Smooth vertical scroll to `#platform`, `#how-it-works`, `#use-cases`, `#pricing`, `#faq`.
- **Hover Micro-Interactions:** Split CTA right square `→` tightens toward the pill on hover; isometric card illustrations animate layers subtly on hover without layout shift.
- **Carousel:** Loops forward/backward cleanly via `40x40` dark buttons on desktop and pagination dots on mobile.
- **FAQ Accordion:** Multi-open accessible `<button aria-expanded>` disclosure panels with `+`/`−` indicator rotation.
- **Mobile Navigation (`<= 809px`):** Single-row `64px` bar collapses nav links into a hamburger drawer; all grids collapse smoothly to 1 column with zero horizontal overflow at `768px`, `390px`, and `375px`.
- **Viewport Reveal Reliability Note:** Dynamic window resizing across framer-motion `whileInView` breakpoints caused hidden elements (`opacity: 0`) on the reference site if the DOM swapped variants without re-triggering observer state. Arche avoids variant-swapping opacity traps by using CSS grid responsiveness + immediate visible fallbacks and `prefers-reduced-motion` support.
- **Subpages Verified:**
  - `/book-a-call` (`#build` pre-selection verified, HTML5/client-side validation verified, clean dark-left + white-right-card split at `1440px` and single-column stack at `390px`).
  - `/privacy` & `/terms` (Centered uppercase micro-badge, `64px` H1, update timestamp, narrow single-column readable legal prose stack, shared Final CTA & Footer).

---

## 4. Visual Asset Inventory (Reference vs. Original Arche Equivalents)

| Reference Asset Type | Observed Reference Approach | Arche Original Implementation |
|---|---|---|
| Diagonal copper/steel shader background | Client-side animated shader/canvas (`#b1715b`, `#9fd0de`, `#000`), `0` external image requests | Custom `<DiagonalShaderBg />` HTML5 Canvas + CSS animated metallic diagonal light bands (zero external requests, honors `prefers-reduced-motion`) |
| Marquee wordmarks | Monochrome SVGs | Arche local/open architecture stack & workflow capability strip |
| Problem & Workflow isometric drawings | Inline monochrome wireframe SVGs with hover/float motion | 7 bespoke inline monochrome SVG isometric illustrations (`FounderProblemStack`, `LeadIntelIso`, `AssumptionIso`, `MarketIntelIso`, `SimulatorIso`, `ExperimentIso`, `InvestorIso`) |
| Showcase visuals | Team photo (`4:3`) | Interactive real-component **Arche Lead Intelligence Workspace Preview** (ICP setup, company profile, PPLX-Decider breakdown, verified source excerpt, deterministic score bar, founder review controls) |
| Audience icons | 6 `24x24` SVGs in square dark tiles | 6 custom `24x24` monochrome architectural icons (`SaaS`, `AI`, `B2B Services`, `Student Founders`, `Accelerators`, `Independent Builders`) |
| Carousel visuals | `1:1` portraits | Structured Arche workflow output cards (challenge -> pipeline -> verified outcome) explicitly stamped `ILLUSTRATIVE SCENARIO` |

---

## 5. Reference Screenshot & Recording Paths

Captured during Phase 0 live inspection (`browser` subagent `07602ee6-427f-41a2-88d0-e2b42c06906f`):
- Hero & Navbar (`1440x900`): `steps/34/media_0.png` (and Hero CTA hover: `steps/182/media_0.png`)
- Problem Split (`1440x900`): `steps/56/media_0.png`
- Workflows Grid & Card Hover (`1440x900`): `steps/61/media_0.png`, `steps/176/media_0.png`
- Builder Advantage & Process Timeline: `steps/66/media_0.png`, `steps/71/media_0.png`
- Industries, Testimonials & Pricing: `steps/76/media_0.png`, `steps/81/media_0.png`, `steps/86/media_0.png`, `steps/191/media_0.png`
- FAQ, Final CTA & Footer: `steps/91/media_0.png`, `steps/157/media_0.png`, `steps/96/media_0.png`, `steps/101/media_0.png`
- Responsive Breakpoints (`1280px`, `1024px`, `768px`, `390px`, `375px`): `steps/203/media_0.png`, `steps/209/media_0.png`, `steps/215/media_0.png`, `steps/235/media_0.png`, `steps/237/media_0.png`, `steps/251/media_0.png`
- Subpages (`/book-a-call`, `/privacy`, `/terms`): `steps/260/media_0.png`, `steps/261/media_0.png`, `steps/270/media_0.png`, `steps/279/media_0.png`, `steps/345/media_0.png`, `steps/289/media_0.png`, `steps/297/media_0.png`
