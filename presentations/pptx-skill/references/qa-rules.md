<!-- references/qa-rules.md -->
# FBC Presentation QA Rules

Use this checklist to verify a generated presentation before finalising it.

## 1. Prompt & Plan

- [ ] Slide count matches the requested count (+/- 1 is acceptable for cover/agenda).
- [ ] Audience and tone are reflected in word choice, formality, and component style.
- [ ] A single key message is present and reinforced across the deck.
- [ ] The outline has a clear beginning, middle, and end.

## 2. Component Selection

- [ ] Each component matches the slide's purpose (e.g. `kpi-*` for numbers, `bar-*` for comparisons, `org-chart` for hierarchy).
- [ ] Variation is appropriate for the audience and slide density.
- [ ] File paths match real files in `components/` or `references/`.
- [ ] No component is used twice in a row unless it serves a deliberate repeated pattern.
- [ ] Cover, agenda, and closing components are used exactly once each.

## 3. Brand & Visual Consistency

- [ ] All colours are from the FBC palette: `#0B4394`, `#00A3E0`, `#4D6E9F`, `#E1F3FD`, `#2D2D2D`, `#FFFFFF`.
- [ ] Typography follows `references/typography-system.html` (sizes, weights, fonts).
- [ ] The FBC logo, "strength · diversity · service" tagline, and brand language appear where expected.
- [ ] No emojis or non-SVG pictographs are used in the final slide content.
- [ ] Icons are SVG, 24×24 viewBox, 2px stroke, and use approved brand colours.
- [ ] Spacing follows the 8 px grid system from `references/design-system.html`.

## 4. Content & Context

- [ ] Slide titles clearly describe the slide's topic.
- [ ] Body text supports the title and does not repeat the title verbatim.
- [ ] Numbers, percentages, and units are consistent and plausible.
- [ ] Chart labels match the chart type (e.g. time-series for line charts, categories for bar charts).
- [ ] KPI values have context labels (what the number means, period, source).
- [ ] All callouts, quotes, and highlights make sense in the deck's narrative.
- [ ] No placeholder text such as "Lorem ipsum" or "[insert]" remains.

## 5. HTML & Technical Quality

- [ ] Each HTML file is well-formed: opening and closing tags match, `</html>` is present.
- [ ] All referenced CSS classes are defined or come from the design system.
- [ ] No inline `style` attributes override brand colours or fonts.
- [ ] No `<script>`, `<iframe>`, or external resource requests are embedded.
- [ ] All image and icon paths resolve to files in `icons/`, `components/`, or `references/`.
- [ ] SVG elements have `viewBox` and valid `stroke`/`fill` values.
- [ ] Dark-background slides use white or `#E1F3FD` text with sufficient contrast.

## 6. Document Structure

- [ ] Slide 1 is a cover/hero slide.
- [ ] Slide 2 is an agenda/table of contents.
- [ ] The final slide is a closing/thank-you slide.
- [ ] Section divider slides (`title-*`) are used between major topics.
- [ ] The deck flows logically from context → data → insight → action.
- [ ] No two consecutive slides have identical layouts without a visual break.

## 7. Final Output

- [ ] All files needed for rendering are present and not empty.
- [ ] The full deck renders without console or validation errors.
- [ ] No component exceeds the slide canvas (13.333" × 7.5" at 96 dpi).
- [ ] The generated PPTX opens and displays correctly.
- [ ] A quick read-through confirms the deck feels coherent and professional.

---

**Rule of thumb:** When in doubt, prefer the stricter brand or accessibility choice. If a slide fails any critical rule (brand colours, emojis, missing assets, broken HTML), it must be fixed before final output.
