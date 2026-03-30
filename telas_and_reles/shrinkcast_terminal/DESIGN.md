# Design System Document: Technical Precision & Editorial Depth

## 1. Overview & Creative North Star: "The Kinetic Lab"
This design system is built to transform a utility-focused video compression tool into a high-end "Kinetic Lab." The Creative North Star is **Precision Engineering meets Brutalist Elegance**. 

We move beyond the "SaaS template" by leaning into the high-contrast relationship between raw technical data (Monospace) and human-centric navigation (Sans-serif). The layout should feel like a high-end developer IDE: dense but breathable, using intentional asymmetry and "heavy" dark surfaces to make the electric green accents feel like they are glowing with energy.

---

## 2. Colors: High-Contrast Monolith
The color palette is anchored in a true-black environment to maximize the vibrancy of the primary accent.

| Token | Hex | Role |
| :--- | :--- | :--- |
| `background` | `#0e0e0e` | The base canvas. Total immersion. |
| `surface-container` | `#1a1919` | Standard card and tool surface. |
| `primary` | `#a4ffb9` | Branding, progress, and high-priority actions. |
| `primary-container` | `#00fd87` | Interactive states and highlights. |
| `on-surface-variant` | `#adaaaa` | Low-priority metadata and "Ghost" labels. |

### The "No-Line" Rule
Standard 1px borders are prohibited for layout sectioning. To separate a sidebar from a main stage, use a shift from `surface` to `surface-container-low`. Boundaries are felt through tonal depth, not drawn with lines.

### Surface Hierarchy & Nesting
Treat the UI as a physical stack. 
1. **The Stage (`background`):** The bottom-most layer.
2. **The Workbench (`surface-container-low`):** Main content areas.
3. **The Instrument (`surface-container-high` / `0.5rem` radius):** Floating panels or active cards.
*Self-Correction: While the initial brief mentions 1px borders for cards, use them only on the highest-elevation elements to signify "active focus."*

### The "Glass & Gradient" Rule (Director's Revision)
To elevate the "flat" aesthetic, use `backdrop-blur` (12px–20px) on any floating overlays or tooltips using a semi-transparent `surface-container-highest` (60% opacity). This creates a "Frosted Graphite" texture that feels premium and custom.

---

## 3. Typography: The Dual-Tone System
We use a high-contrast typographic pairing to distinguish between "Machine Data" and "Human Interface."

*   **Display & Headlines (`Space Grotesk`):** Use for large branding moments and section headers. Its geometric quirks echo the "Electric Green" energy.
*   **Technical Data (`JetBrains Mono`):** Used for file names (e.g., `video_final_v2.mp4`), compression ratios (`-45.2%`), and timestamps. This font is the "Workhorse."
*   **UI Controls (`Inter`):** Used for labels, buttons, and settings. It provides the necessary legibility to balance the technical density of the monospace.

**Scale Highlight:**
- **Headline-LG:** 2rem / Space Grotesk / Bold.
- **Body-MD (Data):** 0.875rem / JetBrains Mono / Medium.
- **Label-SM:** 0.6875rem / Inter / All Caps / Tracking +5%.

---

## 4. Elevation & Depth: Tonal Layering
Traditional shadows are replaced by **Ambient Glows** and **Tonal Shifts**.

*   **The Layering Principle:** A `surface-container-lowest` card placed on a `surface-container-low` section creates a natural "recessed" look. Avoid drop shadows on nested cards.
*   **Ambient Shadows:** For floating modals, use a custom shadow: `0 20px 40px rgba(0, 0, 0, 0.5)` with an additional `0 0 1px #2a2a2a` (The Ghost Border) to define the edge against the dark background.
*   **The "Electric" Glow:** Active progress bars or "Processing" states should utilize a 4px blur of the `primary` color (#00ff88) behind the element to simulate an LED emission.

---

## 5. Components: Engineered Primitives

### Buttons
- **Primary:** `primary-container` background, `on-primary-container` text. 0.5rem (lg) radius. No border.
- **Secondary (The Ghost):** No background. `outline-variant` 1px border. `on-surface` text.
- **Tertiary:** Text-only. Use `JetBrains Mono` for an "engineered" feel.

### Cards & Lists
**Forbid the use of divider lines.** 
- Separate list items using `0.2rem` (1.5) vertical spacing and a subtle `surface-container-low` hover state.
- For video files in a queue, use a "Block Layout": Large `headline-sm` titles with metadata in `label-sm` (Inter) and `body-sm` (Mono).

### The "Compression Symbol" Iconography
- **Signature Icon:** A film frame (thin-line, 1.5px stroke) with a downward-pointing chevron integrated into the center.
- **Stroke Weight:** Maintain a consistent 1.5px stroke for all icons to match the weight of the `Inter` typography.

### Input Fields
- **Default State:** `surface-container-highest` background, no border, `0.375rem` (md) radius.
- **Focus State:** 1px `primary` border with a subtle 2px outer glow.

---

## 6. Do's and Don'ts

### Do:
- **Use Asymmetry:** Place technical stats (Mono) in a right-aligned column while keeping labels (Inter) left-aligned to create a sophisticated editorial grid.
- **Embrace Negative Space:** Use `2.25rem` (10) or `2.75rem` (12) padding for main containers to ensure the dark theme feels "airy" rather than "heavy."
- **Color Intent:** Only use `#00ff88` for interactive or kinetic elements (progress, toggles). Never use it for decorative static text.

### Don't:
- **Don't use 100% white for body text:** Use `on-surface-variant` (#adaaaa) for general descriptions to reduce eye strain and maintain the premium dark aesthetic.
- **Don't use gradients:** Stay true to the flat design request, but use opacity (e.g., 80% to 20% on a surface) to create depth without introducing multi-color ramps.
- **Don't mix font families within the same string:** Keep `JetBrains Mono` and `Inter` in separate blocks to maintain a clean visual hierarchy.

---

## 7. Spacing & Rhythm
The system uses a strictly enforced 0.2rem (Scale 1) base unit.
- **Internal Card Padding:** `1.75rem` (8).
- **Section Gaps:** `3.5rem` (16).
- **Interactive Element Height:** Standardize at `2.75rem` (12) for buttons and inputs to ensure a "chunky," tactile feel for developers.