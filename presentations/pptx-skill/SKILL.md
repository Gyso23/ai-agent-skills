---
name: presentation-generator
description: AI-powered presentation generation using an FBC-branded component library and PptxGenJS native .pptx output
version: 2.0.0
author: FBC Holdings
tags: [presentation, powerpoint, pptxgenjs, html-css, slides, business, fbc]
---

# Presentation Generator Skill

> **strength · diversity · service**
>
> Build polished, FBC-branded PowerPoint presentations from a structured component library, generating native `.pptx` files with Node.js and PptxGenJS.

## Table of Contents

1. [Overview & Purpose](#overview--purpose)
2. [When to Use](#when-to-use)
3. [Prerequisites](#prerequisites)
4. [Pipeline Workflow](#pipeline-workflow)
5. [Component Library](#component-library)
6. [Design System](#design-system)
7. [Usage Instructions](#usage-instructions)
8. [QA Checklist](#qa-checklist)
9. [Examples](#examples)
10. [File Structure Reference](#file-structure-reference)

---

## Overview & Purpose

This skill turns a business prompt into a professional PowerPoint deck by composing the pre-built HTML components in `components/`, extracting design tokens from the FBC brand guide and background themes, and generating a native `.pptx` with PptxGenJS.

### What This Skill Does

- Generates complete slide outlines from a topic, audience, key message, slide count, and tone.
- Selects the right component variation for each slide.
- Extracts brand colors, themes, and typography tokens from the HTML references via `scripts/style-loader.js`.
- Assembles slides using FBC brand colors, type, and spacing.
- Validates deck content against brand and accessibility rules.
- Generates a native `.pptx` file with PptxGenJS (see `references/pptxgenjs-walkthrough.md`, `scripts/style-loader.js`, and `scripts/generate-decks.js`).

### When to Use

- Board, executive, or client-facing FBC presentations.
- Quarterly reviews, project updates, and strategic plans.
- Any slide deck that must follow FBC brand identity.

### Key Capabilities

- **Component-driven assembly** — charts, KPI cards, layouts, diagrams, and more.
- **Brand enforcement** — color, typography, and icon rules are applied automatically.
- **QA loop** — every slide is checked for consistency before conversion.
- **Modular architecture** — components are reusable and easy to update.

---

## When to Use

| Scenario | Recommended Approach |
|----------|--------------------|
| Executive summary | Use `cover/hero-corporate.html` + KPI cards + `closing/thank-you-standard.html`. |
| Data-heavy review | Use `bar-`/`line-` charts + `tables/table-striped.html` + `kpi-` cards. |
| Market share | Use `donut-standard.html` or `pie-labeled.html` with `badges/status-badges.html`. |
| Project timeline | Use `diagrams/process-flow.html` + `progress-milestones.html`. |
| Opening or closing | Use `cover/hero-*.html` or `closing/thank-you-*.html` with the brand tagline. |

---

## Prerequisites

### Tools Needed

- Node.js and `pptxgenjs` (installed via `npm install` in `pptx-skill/`).
- The `pptx-skill` directory with `components/`, `references/`, `icons/`, and `scripts/` folders.
- The PptxGenJS API walkthrough: `references/pptxgenjs-walkthrough.md`.
- The design-token loader: `scripts/style-loader.js`.
- A component-aware validator or the QA checklist in this file.

### File Structure

See [File Structure Reference](#file-structure-reference) for the full tree.

### Knowledge Requirements

- Basic HTML and CSS structure.
- Node.js and the PptxGenJS API for `.pptx` generation.
- FBC brand color and typography rules.
- How to embed SVG icons (no emoji in final output).

---

## Pipeline Workflow

1. **Parse the prompt.** Extract topic, audience, key message, slide count, and tone.
2. **Draft the outline.** Map each slide to a goal (inform, compare, persuade, summarize).
3. **Select components.** Match each slide goal to the most suitable variation in this file.
4. **Load design tokens.** Run `scripts/style-loader.js` to read `references/fbc-brand-guide.html`, `references/fbc-background-themes.html`, and `references/typography-system.html` into semantic color, theme, and typography tokens.
5. **Assemble HTML/CSS.** Build each slide with the selected component and FBC brand classes.
6. **First QA pass.** Validate the assembled deck against `references/qa-rules.md` (colors, fonts, spacing, icons, accessibility, component fit, and content context).
7. **Apply feedback loop.** Fix flagged issues and re-run `references/qa-rules.md` until clean.
8. **Convert to PPTX.** Use the PptxGenJS generator at `scripts/generate-decks.js` (or a custom Node script) to produce the `.pptx`. Apply the tokens loaded by `style-loader.js` and the assets from `references/`.
9. **Second QA pass.** Re-run `references/qa-rules.md` on the converted output to confirm layout, readability, and brand consistency.
10. **Deliver.** Return the PPTX and a brief summary of components used.

### Conversion Approach

- Generate the deck directly as a native `.pptx` using `pptxgenjs` (`npm install pptxgenjs`).
- Use `pres.layout = "LAYOUT_WIDE"` for the 16:9 canvas (13.333" × 7.5").
- Map each slide to `slide.addText`, `slide.addShape`, `slide.addImage`, `slide.addTable`, or `slide.addChart` calls.
- Define a reusable slide master with `pres.defineSlideMaster` for recurring headers, footers, and brand bars.
- Use the theme tokens from `scripts/style-loader.js` to set cover, content, and accent colors so the deck matches a selected theme class.
- Save the result with `await pres.writeFile({ fileName: "..." })`.
- For full API details and examples, see `references/pptxgenjs-walkthrough.md`.

The ready-to-use generator for the FBC deck templates is `scripts/generate-decks.js`; run it with `npm run generate`.
`scripts/style-loader.js` is the source of truth for FBC colors and themes and is required by `generate-decks.js`.

---

## Component Library

All components live in `components/` and are referenced here by their file path. Each component follows the naming convention `component-type-variation.html`.

### Quick Reference: Component Counts

| Category | Variations | Best For |
|----------|------------|----------|
| 📊 Bar Charts | 5 | Comparing categories |
| 📈 Line Charts | 4 | Showing trends over time |
| 🍩 Donut / Pie Charts | 4 | Part-to-whole and progress |
| 🎯 KPI Cards | 6 | Single-number highlights |
| 🎬 Title Slides | 3 | Section openers |
| 🔀 Diagrams | 3 | Processes, systems, org structure |
| 📍 Progress Components | 3 | Completion and status |
| 🏷️ Badges & Tags | 2 | Categorization and status |
| 📑 Tables | 4 | Structured data |
| 🧭 Agenda / Navigation | 1 | Table of contents |
| ✨ Closing Slides | 2 | Final message / CTA |
| 🖼️ Cover / Hero Slides | 2 | Opening impact |
| 🎨 Brand Assets | 5 | Background themes, color, typography, brand guide, and design system |

---

### 📊 Bar Charts

Use for comparing categories, values, or growth across business lines. Choose the layout that matches label length and number of series.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Standard Horizontal Bar | `components/charts/bar-horizontal-standard.html` | Long category labels or many items | Inline values on gradient bars |
| Vertical Bar with Grid | `components/charts/bar-vertical-grid.html` | Time-series or rank comparisons | Grid lines for precise reading |
| Grouped Bar | `components/charts/bar-grouped.html` | Year-over-year or multi-series | Side-by-side grouped bars |
| Stacked Bar | `components/charts/bar-stacked.html` | Showing composition of a total | Color-coded segments and legend |
| Minimalist Executive | `components/charts/bar-minimal-executive.html` | Executive dashboards on dark backgrounds | Subtle, dark-themed bars |

```html
<!-- components/charts/bar-horizontal-standard.html -->
<div class="bar-item">
  <span class="bar-label">Enterprise Suite</span>
  <div class="bar-track">
    <div class="bar-fill bar-color-1">
      <span class="value">$24.6M</span>
    </div>
  </div>
</div>
```

### 📈 Line Charts

Use for showing trends, trajectories, or multi-series performance over time.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Multi-Series with Gradient | `components/charts/line-multi-gradient.html` | Comparing several trends | Area fills and color-coded series |
| Smooth with Highlights | `components/charts/line-smooth-highlight.html` | Growth trends with callouts | Curved line with annotation box |
| Dark Theme | `components/charts/line-dark-theme.html` | Dashboard-style dark slides | Multi-line on dark grid |
| Minimal | `components/charts/line-minimal.html` | Clean one-line summaries | No grid, end-point value label |

```html
<!-- components/charts/line-smooth-highlight.html -->
<path d="M 0,250 Q 40,240 80,230 ..." stroke="#3b82f6" fill="none"/>
<circle cx="640" cy="50" r="8" fill="#dc2626" stroke="#ffffff" stroke-width="3"/>
<div class="annotation">
  <div class="annotation-label">Peak Growth</div>
  <div class="annotation-value">+64% MoM</div>
</div>
```

### 🍩 Donut / Pie Charts

Use for market share, segment distribution, and completion or satisfaction scores.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Standard Donut | `components/charts/donut-standard.html` | Market share or distribution | Center label with total |
| Multi-Level Donut | `components/charts/donut-multi-level.html` | Hierarchical data | Two concentric rings |
| Labeled Pie | `components/charts/pie-labeled.html` | Segments with direct labels | Percentage labels on slices |
| Semi-Circle Gauge | `components/charts/gauge-semi-circle.html` | NPS or completion scores | Arc-based progress readout |

```html
<!-- components/charts/donut-standard.html -->
<div class="fbc-donut">
  <svg viewBox="0 0 100 100">
    <circle class="donut-ring" cx="50" cy="50" r="40"/>
    <circle class="donut-segment" cx="50" cy="50" r="40" stroke-dasharray="175 251"/>
  </svg>
  <span class="donut-label">65%</span>
</div>
```

---

### 🎯 KPI Cards

Use KPI cards when a single number or metric must stand out on a slide.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Standard with Trend | `components/cards/kpi-standard.html` | Four-metric dashboard | Icon, value, and delta pill |
| Large Number | `components/cards/kpi-large-number.html` | Executive-style big numbers | Dark cards with YoY change |
| Mini Dashboard | `components/cards/kpi-mini-dashboard.html` | Dense KPI grid | Compact value/change layout |
| with Progress Bar | `components/cards/kpi-with-progress.html` | Metric with completion | KPI value plus linear bar |
| with Sparkline | `components/cards/kpi-with-sparkline.html` | Metric with mini trend | Tiny inline chart |
| Dark Executive | `components/cards/kpi-dark-executive.html` | Dark-themed executive slides | White numbers on dark background |

```html
<!-- components/cards/kpi-standard.html -->
<div class="kpi-card">
  <div class="kpi-icon icon-blue">📊</div>
  <div class="kpi-label">Total Revenue</div>
  <div class="kpi-value">$45.2M</div>
  <div class="kpi-change positive">↑ 23% <span class="kpi-period">vs Q3</span></div>
</div>
```

> **Pro tip:** Replace the `📊` placeholder icon with an SVG from `icons/icon-library.html` before rendering to PPTX.

---

### 🎬 Title Slides

Use to introduce a new section or chapter. Keep typography dominant and supportive.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Corporate | `components/layouts/title-corporate.html` | Formal business presentations | Centered, gradient-branded |
| Consulting | `components/layouts/title-consulting.html` | Consulting or pitch decks | Asymmetric, professional |
| Minimal | `components/layouts/title-minimal.html` | Clean, modern sections | Text-only, lots of whitespace |

```html
<!-- components/layouts/title-corporate.html -->
<section class="fbc-slide fbc-slide--title">
  <span class="badge">Section</span>
  <h1 class="title">Section Title</h1>
  <p class="subtitle">Supporting subtitle goes here</p>
</section>
```

---

### 🔀 Diagrams

Use to explain processes, relationships, or structures.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Architecture | `components/diagrams/architecture.html` | System or platform architecture | Layered blocks and arrows |
| Process Flow | `components/diagrams/process-flow.html` | Sequential workflows | Left-to-right or top-to-bottom steps |
| Org Chart | `components/diagrams/org-chart.html` | Reporting structure | Hierarchical node tree |

```html
<!-- components/diagrams/process-flow.html -->
<div class="process-step">
  <div class="step-number">01</div>
  <div class="step-title">Discovery</div>
  <div class="step-desc">Define scope and objectives</div>
</div>
```

---

### 📍 Progress Components

Use for completion, status, or staged progress.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Standard with Label | `components/progress/progress-standard.html` | Linear percentage | Text label plus percentage fill |
| Circular | `components/progress/progress-circular.html` | Radial completion | Circular arc and center label |
| Milestones | `components/progress/progress-milestones.html` | Multi-stage workflow | Icon + label per stage |

```html
<!-- components/progress/progress-standard.html -->
<div class="progress-bar">
  <div class="progress-track">
    <div class="progress-fill" style="width: 78%;"></div>
  </div>
  <span class="progress-label">78% Complete</span>
</div>
```

---

### 🏷️ Badges & Tags

Use for status, categories, or highlights without taking up much space.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Status Badges | `components/badges/status-badges.html` | On-track, at-risk, complete | Color-coded pill |
| Tag Cloud | `components/badges/tag-cloud.html` | Categorization labels | Grouped or weighted tags |

```html
<!-- components/badges/status-badges.html -->
<span class="fbc-badge fbc-badge--success">On Track</span>
<span class="fbc-badge fbc-badge--warning">At Risk</span>
<span class="fbc-badge fbc-badge--danger">Behind</span>
```

---

### 📑 Tables

Use for precise structured comparisons.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Basic | `components/tables/table-basic.html` | General data | Clean rows and headers |
| Striped with Highlights | `components/tables/table-striped.html` | Long or scan-heavy tables | Alternating rows and status pills |
| Comparison Matrix | `components/tables/table-comparison.html` | Feature or plan comparison | Column highlight and check marks |
| Interactive / Sortable | `components/tables/table-interactive.html` | Filtered rankings | Pagination and filter tabs |

```html
<!-- components/tables/table-basic.html -->
<table class="data-table">
  <thead><tr><th>Region</th><th>Revenue</th><th>YoY</th></tr></thead>
  <tbody>
    <tr><td>North America</td><td><strong>$24.6M</strong></td><td class="positive">↑ 18.4%</td></tr>
  </tbody>
</table>
```

---

### 🧭 Agenda / Navigation

Use for agendas, section markers, or slide navigators.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Table of Contents | `components/navigation/agenda-toc.html` | Opening agenda | Numbered sections with status |

```html
<!-- components/navigation/agenda-toc.html -->
<div class="toc-item">
  <span class="number">01</span>
  <div class="content">
    <div class="title">Executive Summary</div>
    <div class="desc">Key highlights &amp; strategic overview</div>
  </div>
  <span class="status completed">✓ Done</span>
</div>
```

---

### ✨ Closing Slides

Use for final takeaways, calls to action, or thank-you slides.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Standard Thank You | `components/closing/thank-you-standard.html` | Branded closing | Gradient background with contact block |
| Minimal Thank You | `components/closing/thank-you-minimal.html` | Clean closing | Centered, lots of whitespace |

```html
<!-- components/closing/thank-you-standard.html -->
<section class="slide" style="background: linear-gradient(135deg, #0B4394, #00A3E0);">
  <div class="title">Thank You</div>
  <div class="tagline">
    <strong>strength</strong> · <strong>diversity</strong> · <strong>service</strong>
  </div>
</section>
```

---

### 🖼️ Cover / Hero Slides

Use for the opening slide or title card.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| Corporate Hero | `components/cover/hero-corporate.html` | High-impact corporate opening | Gradient diagonal with year badge |
| Minimal Hero | `components/cover/hero-minimal.html` | Clean, modern opening | Thin accent bars and left-aligned type |

```html
<!-- components/cover/hero-corporate.html -->
<div class="slide">
  <div class="content">
    <span class="badge">Q4 2024</span>
    <h1 class="title">Annual <span class="highlight">Performance</span> Review</h1>
    <p class="subtitle">A comprehensive look at growth, innovation, and strategic progress</p>
  </div>
  <div class="right-content">
    <div class="year">2024</div>
    <div class="quarter">Q4 Report</div>
  </div>
</div>
```

---

### 🎨 Brand Assets

Use to ensure visual and brand consistency across all slides.

| Variation | File | When to Use | Key Feature |
|-----------|------|-------------|-------------|
| FBC Background Themes | `references/fbc-background-themes.html` | Slide canvases and master slides | 25+ theme classes covering gradients, patterns, overlays, and tech styles |
| Color Reference | This `SKILL.md` | Color palette and role guidance | Six approved FBC hex codes |
| Typography System | `references/typography-system.html` | Type scale and styles | Headings, body, special text, and spacing |
| Brand Color Guide | `references/fbc-brand-guide.html` | Color palette, logo usage, CSS variables | Six color swatches and hierarchy |
| Design System | `references/design-system.html` | Grid, spacing, shadows, buttons, cards, forms | Complete visual language and UI rules |
| Style Token Loader | `scripts/style-loader.js` | Parse references into PptxGenJS-ready tokens | Brand colors, theme variants, and typography scale |

```html
<!-- references/fbc-background-themes.html -->
<div class="slide theme-navy-grad">
  <!-- Your slide content here -->
</div>
```

---

## Design System

### Color Palette

| Color Name | Hex | Role |
|------------|-----|------|
| Navy / Deep Blue | `#0B4394` | Primary brand color, outer ring, gradient base |
| Vibrant Cyan / Sky Blue | `#00A3E0` | Dominant accents, highlights, links |
| Steel / Slate Blue | `#4D6E9F` | Supporting charts, waves, secondary data |
| Ice Blue / White Highlight | `#E1F3FD` | Light backgrounds, fills, hover states |
| Charcoal / Off-Black | `#2D2D2D` | Body text, dark backgrounds, contrast elements |
| Pure White | `#FFFFFF` | Background canvas and dark-on-light text |

### Typography System

The full visual type scale is in `references/typography-system.html`. Use the table below to pick the right style for each slide element.

| Style | Font | Size | Weight | Letter Spacing | Line Height | Use Case |
|-------|------|------|--------|----------------|-------------|----------|
| H1 | Inter | 48px | 700 | -1.5px | 1.1 | Title slides, covers |
| H1 Alt | Inter | 44px | 300 | -0.5px | 1.1 | Elegant titles |
| H2 | Inter | 36px | 700 | -1px | 1.2 | Section headers |
| H2 Alt | Inter | 32px | 300 | -0.5px | 1.2 | Subtle sections |
| H3 | Inter | 28px | 600 | -0.5px | 1.2 | Sub-section headers |
| H3 Alt | Inter | 24px | 400 | -0.3px | 1.2 | Soft sub-headers |
| H4 | Inter | 22px | 600 | -0.3px | 1.3 | Card titles, list headers |
| H4 Alt | Inter | 20px | 400 | 0 | 1.3 | Subtle card titles |
| H5 | Inter | 18px | 600 | 0 | 1.3 | Item titles, features |
| H5 Alt | Inter | 16px | 500 | 0 | 1.3 | Subdued items |
| H6 | Inter | 15px | 600 | 0.5px (UPPER) | 1.3 | Labels, badges |
| H6 Alt | Inter | 14px | 500 | 1px (UPPER) | 1.3 | Subtle labels |
| Body Large | Inter | 18px | 400 | 0 | 1.6 | Lead text, hero body |
| Body Base | Inter | 16px | 400 | 0 | 1.6 | Standard body text |
| Body Small | Inter | 14px | 400 | 0 | 1.5 | Supporting text |
| Caption | Inter | 12px | 400 | 0 | 1.4 | Footnotes, metadata |
| Micro | Inter | 10px | 400 | 0 | 1.3 | Fine print, sources |
| Hero | Inter | 64px | 700 | -2px | 1.1 | Bold statement slides |
| Stat | Inter | 56px | 700 | -2px | 1 | Large numbers, KPIs |
| KPI | Inter | 42px | 700 | -1.5px | 1 | Metric values |
| Quote | Georgia | 24px | 400 | 0 | 1.6 | Testimonials |
| Tag | Inter | 10px | 500 | 0.5px (UPPER) | 1.3 | Status labels, tags |

### Typography Rules

1. **Primary font:** Inter for all digital content.
2. **Formal font:** Georgia for print and formal decks.
3. **Code font:** JetBrains Mono for technical content.
4. **Emphasis color:** Cyan `#00A3E0`.
5. **Body color:** Charcoal `#2D2D2D`.
6. **Muted color:** Slate `#4D6E9F`.
7. **Minimum contrast:** 4.5:1 for body text, 3:1 for large text.
8. **Spacing:** 8px grid system.
9. **Never use emojis** — use SVG icons only.
10. **Maximum three font sizes per slide.**

### FBC Background Themes

| Category | Themes |
|----------|--------|
| Solid Gradients | Navy Gradient, Cyan Burst, Dual Tone, Abstract Gradient |
| Geometric Patterns | Dots, Striped Lines, Diamond, Hexagon, Subtle Grid |
| Accent Styles | Diagonal Accent, Corner Accent, Side Bar, Corner Brackets |
| Overlay Effects | Overlapping Circles, Floating Shapes, Bubbles, Centered Glow |
| Split Layouts | Diagonal Split, Diagonal Gradient Split, Steel Wave |
| Minimal Styles | Minimal White, Soft Gradient, Gradient Overlay |
| Tech Styles | Tech Grid, Gradient Mesh |

### Theme Usage Rules

1. **Title Slides** — Use solid gradients (Navy, Cyan Burst, Abstract Gradient).
2. **Content Slides** — Use minimal styles (Minimal White, Soft Gradient).
3. **Section Dividers** — Use accent styles (Diagonal Accent, Side Bar).
4. **Data / Charts** — Use subtle patterns (Dots, Grid, Wave).
5. **Closing Slides** — Use elegant styles (Centered Glow, Gradient Overlay).

### Spacing System

- Base unit: **8 px / 6 pt**.
- Slide padding: **48 px** on all sides.
- Component gaps: **16 px** (small), **32 px** (medium), **48 px** (large).
- Keep 20% of the slide as whitespace for executive slides; 10% for info-dense slides.

### Icon Usage Rules

**CRITICAL: Never use emoji glyphs in the final presentation output.**

All icons must be SVG-based using the icon library at `icons/icon-library.html`. Full guidance is also in `icons/icon-library.md`.

1. **Reference the icon library** — All available icons are documented in `icons/icon-library.html`.
2. **Copy the SVG code** — Each icon is provided as clean SVG markup.
3. **Customize colors** — Use `stroke="#0B4394"`, `stroke="#00A3E0"`, or other FBC semantic colors.
4. **Maintain consistency** — All icons use 24×24 viewBox with 2px stroke.

```html
<!-- CORRECT - Using SVG icon -->
<div class="icon">
  <svg viewBox="0 0 24 24">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
</div>
```

**Do not use emoji glyphs or pictographs as icons.**

---

## Usage Instructions

### How to Combine Components

1. Start with `components/cover/hero-*.html`.
2. Use `components/navigation/agenda-toc.html` for the agenda.
3. Alternate `components/charts/`, `components/cards/`, and `components/tables/` to keep pacing varied.
4. Close with `components/closing/thank-you-*.html`.

### How to Generate

1. Install dependencies: `npm install` from `pptx-skill/`.
2. Adapt or create a Node script using the helpers in `scripts/generate-decks.js`.
3. Use `pres.layout = "LAYOUT_WIDE"` for 16:9 output.
4. Run the generator with `npm run generate` (or `node scripts/generate-decks.js`).
5. Validate the resulting `.pptx` against the [QA Checklist](#qa-checklist).

For detailed API coverage, see `references/pptxgenjs-walkthrough.md`.

### How to Customize

- Swap theme classes from `references/fbc-background-themes.html` on the slide `<div>`.
- Replace chart data values inline (`style="width:78%"` or SVG `stroke-dasharray`).
- Update KPI values and labels inside component markup.
- Change colors only with the [FBC color palette](#color-palette).

### Best Practices

- One key message per slide.
- Use the tagline `strength · diversity · service` on cover and closing slides.
- Limit charts to one main idea each.
- Use `table-compact` styles for dense financial tables.
- Replace any emoji placeholders in the reference HTML with SVG icons.
- Validate every slide with the [QA Checklist](#qa-checklist).

---

## QA Checklist

The complete QA rules are in `references/qa-rules.md`. Use the checklist below for quick validation.

### What to Validate

- [ ] All colors match the FBC palette.
- [ ] No emoji used in any slide body.
- [ ] All icons are SVG and sourced from `icons/icon-library.html`.
- [ ] Typography follows the [type scale](#typography-guidelines).
- [ ] Slide content fits inside 48 px safe padding.
- [ ] Chart numbers are readable and labels are not truncated.
- [ ] Brand tagline appears on cover and closing slides.
- [ ] Component file paths in this skill match the actual files.
- [ ] Background theme classes use the correct class from `references/fbc-background-themes.html`.

### Common Issues and Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| Text overflows slide | Too much content or large type | Use `table-compact` or split into two slides. |
| Chart colors look off | Non-brand hex codes | Replace with the [color palette](#color-palette). |
| Missing icons | Emoji used instead of SVG | Swap with `<svg><use .../></svg>`. |
| Low contrast | Light text on light background | Use `#2D2D2D` on `#FFFFFF` or vice versa. |
| Misaligned grids | Inconsistent spacing | Snap to the 8 pt spacing base unit. |

---

## Examples

### Sample Prompts

1. **Q3 board review:**
   > "Create a 10-slide board review of FBC Q3 performance with a `hero-corporate` cover, `agenda-toc`, 3 KPI cards, `bar-horizontal-standard`, `org-chart`, and `thank-you-standard` closing."

2. **Product launch:**
   > "Generate a 7-slide executive deck for a new FBC product launch using `hero-minimal`, `kpi-large-number`, `process-flow`, and `thank-you-minimal`."

3. **Annual financial summary:**
   > "Build a 12-slide annual summary with `donut-standard`, `table-striped`, `kpi-standard`, `line-multi-gradient`, and `thank-you-standard`."

### Expected Outputs

| Prompt | Component Selection | Slide Count |
|--------|---------------------|-------------|
| Q3 board review | `hero-corporate`, `agenda-toc`, `kpi-*`, `bar-horizontal-standard`, `org-chart`, `thank-you-standard` | 10 |
| Product launch | `hero-minimal`, `kpi-large-number`, `process-flow`, `thank-you-minimal` | 7 |
| Annual summary | `hero-corporate`, `donut-standard`, `table-striped`, `kpi-standard`, `line-multi-gradient`, `thank-you-standard` | 12 |

---

## File Structure Reference

```text
pptx-skill/
├── SKILL.md (this file)
├── README.md
├── package.json (Node / pptxgenjs dependencies and scripts)
├── references/
│   ├── fbc-background-themes.html
│   ├── typography-system.html
│   ├── fbc-brand-guide.html
│   ├── design-system.html
│   ├── qa-rules.md
│   └── pptxgenjs-walkthrough.md
├── components/
│   ├── charts/
│   │   ├── bar-horizontal-standard.html
│   │   ├── bar-vertical-grid.html
│   │   ├── bar-grouped.html
│   │   ├── bar-stacked.html
│   │   ├── bar-minimal-executive.html
│   │   ├── line-multi-gradient.html
│   │   ├── line-smooth-highlight.html
│   │   ├── line-dark-theme.html
│   │   ├── line-minimal.html
│   │   ├── donut-standard.html
│   │   ├── donut-multi-level.html
│   │   ├── pie-labeled.html
│   │   └── gauge-semi-circle.html
│   ├── cards/
│   │   ├── kpi-standard.html
│   │   ├── kpi-large-number.html
│   │   ├── kpi-mini-dashboard.html
│   │   ├── kpi-with-progress.html
│   │   ├── kpi-with-sparkline.html
│   │   └── kpi-dark-executive.html
│   ├── layouts/
│   │   ├── title-corporate.html
│   │   ├── title-consulting.html
│   │   └── title-minimal.html
│   ├── diagrams/
│   │   ├── architecture.html
│   │   ├── process-flow.html
│   │   └── org-chart.html
│   ├── progress/
│   │   ├── progress-standard.html
│   │   ├── progress-circular.html
│   │   └── progress-milestones.html
│   ├── badges/
│   │   ├── status-badges.html
│   │   └── tag-cloud.html
│   ├── tables/
│   │   ├── table-basic.html
│   │   ├── table-striped.html
│   │   ├── table-comparison.html
│   │   └── table-interactive.html
│   ├── navigation/
│   │   └── agenda-toc.html
│   ├── closing/
│   │   ├── thank-you-standard.html
│   │   └── thank-you-minimal.html
│   └── cover/
│       ├── hero-corporate.html
│       └── hero-minimal.html
├── icons/
│   ├── icon-library.html
│   └── icon-library.md
└── scripts/
    ├── style-loader.js (parses HTML references into FBC design tokens)
    └── generate-decks.js (PptxGenJS generator for FBC-branded decks)
```

