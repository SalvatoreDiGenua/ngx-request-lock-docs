---
name: ngx-request-lock
description: Bilingual Angular documentation with interactive request examples.
colors:
  page: "#f9fbfd"
  slate-900: oklch(20.8% 0.042 265.755)
  slate-950: oklch(12.9% 0.042 264.695)
  slate-100: oklch(96.8% 0.007 247.896)
  white: "#fff"
  code-canvas: "#0b1322"
  sky-800: oklch(44.3% 0.11 240.79)
  sky-900: oklch(39.1% 0.09 240.876)
  sky-700: oklch(50% 0.134 242.749)
  sky-100: oklch(95.1% 0.026 236.824)
  sky-950: oklch(29.3% 0.066 243.157)
  rose-700: oklch(51.4% 0.222 16.935)
  rose-800: oklch(45.5% 0.188 13.697)
  emerald-100: oklch(95% 0.052 163.051)
  emerald-800: oklch(43.2% 0.095 166.913)
typography:
  display:
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: 2.5rem
    lineHeight: 1.2
    fontWeight: 600
  headline:
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: 1.875rem
    lineHeight: 1.2
    fontWeight: 600
  heading:
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: 1.5rem
    lineHeight: 1.3333333333333333
    fontWeight: 600
  title:
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: 1.125rem
    lineHeight: 1.5555555555555556
    fontWeight: 600
  body:
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: 1rem
    lineHeight: 1.5
    fontWeight: 400
  label:
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: .875rem
    lineHeight: 1.4285714285714286
    fontWeight: 600
  status:
    fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif"
    fontSize: .75rem
    lineHeight: 1.3333333333333333
    fontWeight: 600
  code:
    fontFamily: "'Cascadia Code', 'SFMono-Regular', Consolas, monospace"
    fontSize: .875rem
    lineHeight: 1.7
    fontWeight: 400
rounded:
  md: .375rem
  lg: .5rem
  xl: .75rem
  full: 9999px
spacing:
  "2": .5rem
  "3": .75rem
  "4": 1rem
  "5": 1.25rem
  "6": 1.5rem
  "8": 2rem
  "12": 3rem
components:
  button-home:
    backgroundColor: "{colors.sky-800}"
    textColor: "{colors.white}"
    rounded: "{rounded.lg}"
    padding: .625rem 1.25rem
    typography: "{typography.label}"
  button-home-hover:
    backgroundColor: "{colors.sky-900}"
  button-save:
    backgroundColor: "{colors.sky-700}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: .5rem 1rem
    typography: "{typography.label}"
  button-save-hover:
    backgroundColor: "{colors.sky-800}"
  button-delete:
    backgroundColor: "{colors.rose-700}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: .5rem 1rem
    typography: "{typography.label}"
  button-delete-hover:
    backgroundColor: "{colors.rose-800}"
  button-finish:
    backgroundColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: .5rem 1rem
    typography: "{typography.label}"
  button-finish-hover:
    backgroundColor: "{colors.slate-100}"
  demo-input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.slate-900}"
    rounded: "{rounded.md}"
    padding: .5rem .75rem
  current-topic:
    backgroundColor: "{colors.sky-100}"
    textColor: "{colors.sky-950}"
    rounded: "{rounded.lg}"
    padding: .5rem .75rem
  status-ok:
    backgroundColor: "{colors.emerald-100}"
    textColor: "{colors.emerald-800}"
    rounded: "{rounded.full}"
    typography: "{typography.status}"
    padding: .25rem .75rem
  guide-link:
    rounded: "{rounded.lg}"
    padding: 1rem
    textColor: "{colors.slate-900}"
  code-block:
    rounded: "{rounded.xl}"
    backgroundColor: "{colors.code-canvas}"
    textColor: "{colors.slate-100}"
  flow-scenario:
    padding: 0 .25rem
---

# Design System: ngx-request-lock

## Overview

**Creative North Star: "The Developer’s Handbook"**

A reader can keep a guide beside an editor and move between a paragraph, a line of code and the resulting button state. Give code and diagrams the strongest contrast. Keep navigation quiet enough for a reader to return to the same line after a glance away.

Use near-flat surfaces, compact controls and small changes of tone. A number, a label or a highlighted line should explain what changed. Avoid promotional effects that compete with the example.

**Key Characteristics:**

- Short reading measures and wider examples
- Dark code in both themes
- Compact controls with visible keyboard focus

## Colors

Sky marks interaction against a cool slate page. The semantic variables in [styles.css](src/styles.css) coexist with Tailwind utilities in the templates. Match the component’s actual color source.

### Primary

**Sky Blue** (sky-800) fills the home action, deepening to sky-900 on hover. In dark mode it starts at sky-700 and deepens to sky-800. Demo actions use that second pair in both themes. The diagram uses the separate brand-active variable (#075985), changing to brand-fg-inverse (#7dd3fc) in dark mode.

### Secondary

Emerald marks success and enabled controls. Rose signals failure or a destructive action. Amber identifies warnings and copy errors. Pair each state with text.

### Neutral

**Slate Ink** (slate-900) carries guide headings on the page (#f9fbfd). The dark shell uses slate-950 with slate-100 text. **Midnight** (#0b1322) sits beneath source lines in either theme. Inline code uses #123d59 on #e0ebf3 in light mode and #f1f5f9 on #253b50 in dark mode.

**The Code Canvas Rule.** Switch the page theme and check that the source canvas stays Midnight while inline code follows the surrounding prose.

## Typography

Segoe UI heads the system sans stack for headings, body copy and controls. Cascadia Code leads the monospace stack for source, with SFMono-Regular and Consolas as fallbacks. The scale uses discrete steps.

### Hierarchy

- **Display and headline** use weight 600. The home title spans at most 30ch and grows from 30/36px to 40/48px at 40rem. Guide titles use 30/36px within 32ch.
- **Section and subsection** use 24/32px and 18/28px at 600. The home example also uses the smaller size.
- **Body** starts at 16/24px for guide introductions. Article text inherits 1.6 where utilities leave it unchanged. The home lead uses 16/26px.
- **Labels** use 14/20px at 500 or 600. Status text uses 12/16px at 600.
- **Code** uses 14px with 1.625 line height before highlighting and 1.7 in Shiki. Inline identifiers use 0.875em at 500 and can wrap anywhere.

## Layout

The [shell](src/app/core/layout/docs-shell/docs-shell.ts) centers an 80rem frame under a sticky header. Main content has 2.5rem vertical padding. At 48rem, side gutters grow from 1rem to 1.5rem and a 15rem sidebar appears with a 2rem gap. Below that breakpoint the drawer is 18rem wide, capped at 85vw.

Direct article paragraphs and ordered lists stop at 72ch. The home lead uses 65ch and its example can reach 59rem. The index has two equal columns with 1.5rem row gaps and 2rem column gaps, collapsing at 720px and below. Most spacing follows a 0.25rem unit. Section headings have 3rem above, 1rem below and 6rem of scroll clearance.

## Elevation & Depth

Use surface changes for the sidebar, guide links and callouts. Shadows indicate small controls or temporary layers. The exact Tailwind values are recorded in [design.json](.impeccable/design.json).

### Shadow Vocabulary

- **2xs** (0 1px at 5% black) sits under the status pill.
- **sm** combines 1px and 2px vertical offsets at 10% black for demo buttons and inputs.
- **lg** lifts the focused skip link. **xl** separates the mobile drawer from the page.

Color transitions typically take 150ms. The drawer moves over 200ms with ease-out. Reduced motion sets animation and transition durations to 0.01ms, limits animations to one iteration and restores automatic scrolling.

## Shapes

Use 6px corners on demo fields, buttons and inline code, 8px on home actions and guide links, and 12px on code, callout and diagram frames. Status pills have fully rounded ends. Diagram steps use circular 1.75rem markers.

## Components

### Navigation and guide links

Keep the current topic easy to recover. Sidebar links have 8px vertical and 12px horizontal padding. The current route pairs sky-100 with sky-950 and reverses the pair in dark mode. Guide links have 16px padding, an arrow and a short description. Hover changes the surface to slate-100 or slate-800. Keyboard focus outlines the whole link area.

### Actions and fields

Keep actions close to their example. The home link has a 44px minimum height and 10px by 20px padding. Its companion is underlined. [Demo buttons](src/app/pages/examples/demos.ts) use 8px by 16px padding, a deeper fill on hover and a 2px focus ring with a 2px offset. Secondary buttons use a slate border. Disabled buttons use 60% opacity and a blocked cursor. Inputs have 8px by 12px padding and a sky-500 border and ring on focus.

### Feedback and callouts

Show a result only when there is one. The polite status pill pairs a dot with a message and 4px by 12px padding. Callouts pair a 20px icon with a heading and body inside 20px padding. Use sky for information, slate for notes, emerald for tips and amber for warnings.

### Code blocks

Keep tools separate from source. The [code block](src/app/shared/ui/code-block/code-block.ts) clips its rounded frame around a slate-800 toolbar and a horizontally scrollable canvas with 20px by 24px padding. Hover shades a line #16243b. Copy feedback uses emerald for success and amber for failure. Focus on the scroll area draws inward.

### Request diagram

Let available width determine how a step reads. The [diagram](src/app/shared/ui/diagram-block/diagram-block.css) uses a 1px border at 17% current color and fluid padding from 0.75rem to 1.5rem. A 2px underline marks the selected scenario and a 2px outline with 3px offset marks keyboard focus. At 42rem of container width, event, count and state share a row with 8rem and 8.5rem reserved for the last two. Below that width the event takes its own line and inline labels replace column headings.

## Do's and Don'ts

### Do:

- **Do** keep explanatory paragraphs within 72ch and let source scroll inside its own frame.
- **Do** retain text for every result and a visible 2px keyboard focus indicator.

### Don't:

- **Don't** use the drawer’s xl shadow on guide links or callouts.
- **Don't** replace the 42rem diagram container query with a viewport breakpoint.
- **Don't** add promotional effects around the primary example.
