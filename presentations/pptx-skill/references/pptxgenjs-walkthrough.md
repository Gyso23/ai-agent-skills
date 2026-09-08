# PptxGenJS API Walkthrough

A practical guide to generating native `.pptx` files with Node.js and [PptxGenJS](https://github.com/gitbrent/PptxGenJS) — the engine used by the `pptx-skill` generator.

## 1. Installation & Setup

```bash
npm install pptxgenjs
```

```js
const pptxgen = require("pptxgenjs");
const pres = new pptxgen();

pres.layout = "LAYOUT_WIDE"; // 13.33" x 7.5" widescreen
// other options: LAYOUT_4x3, LAYOUT_16x9, or a custom layout:
// pres.defineLayout({ name: "CUSTOM", width: 10, height: 7.5 });
```

Everything in PptxGenJS is positioned in inches (or you can pass `{ w: "50%" }` style percentages for some properties). The coordinate origin `(0,0)` is the top-left corner of the slide.

## 2. Slides & Basic Text

```js
const slide = pres.addSlide();
slide.background = { color: "1E2761" }; // hex, no '#'

slide.addText("Hello World", {
  x: 0.5, y: 0.5, w: 9, h: 1,
  fontFace: "Calibri",
  fontSize: 32,
  bold: true,
  color: "FFFFFF",
  align: "left",      // left | center | right
  valign: "middle",   // top | middle | bottom
  isTextBox: true,
});
```

Rich text (mixed formatting in one block) uses an array of runs instead of a plain string:

```js
slide.addText([
  { text: "Status: ", options: { bold: true } },
  { text: "Approved", options: { color: "3F8E58", bold: true } },
  { text: "\nReviewed by Legal.", options: { fontSize: 11, breakLine: true } },
], { x: 1, y: 1, w: 5, h: 1 });
```

## 3. Shapes

PptxGenJS supports the full PowerPoint autoshape library: `rect`, `roundRect`, `ellipse`, `triangle`, `line`, `chevron`, arrows, and more.

```js
slide.addShape("roundRect", {
  x: 1, y: 1, w: 4, h: 2,
  rectRadius: 0.1,
  fill: { color: "FFFFFF" },
  line: { color: "DCE3F2", width: 1 },
  shadow: { type: "outer", color: "000000", opacity: 0.15, blur: 6, offset: 2, angle: 90 },
});
```

Shapes are how you build "card" layouts, dividers, colored bands, and icon backgrounds (e.g., a colored circle behind a checkmark character) when you don't have an image asset.

## 4. Images

```js
slide.addImage({ path: "/path/to/logo.png", x: 0.3, y: 0.3, w: 1.5, h: 0.5 });

// or from a base64 string (useful for generated charts/icons)
slide.addImage({ data: "image/png;base64,iVBORw0KG...", x: 1, y: 1, w: 2, h: 2 });
```

## 5. Tables

Tables take a 2D array of rows. Each cell can be a plain string or an object with its own formatting — this is how you get colored header rows or per-cell severity coloring:

```js
const rows = [
  [
    { text: "Severity", options: { bold: true, color: "FFFFFF", fill: { color: "141B47" } } },
    { text: "SLA", options: { bold: true, color: "FFFFFF", fill: { color: "141B47" } } },
  ],
  [
    { text: "Critical", options: { bold: true, color: "FFFFFF", fill: { color: "B23A2F" } } },
    "30 days",
  ],
];

slide.addTable(rows, {
  x: 0.5, y: 1.5, w: 9, h: 2,
  colW: [3, 6],       // fixed column widths (inches); omit to auto-distribute
  fontSize: 13,
  border: { type: "solid", color: "DCE3F2", pt: 1 },
  autoPage: false,    // prevents PowerPoint from splitting the table across slides
});
```

## 6. Native Charts

This is the feature that makes PptxGenJS worth using over a static image — charts stay editable in PowerPoint.

```js
slide.addChart("bar", [
  { name: "Standard", labels: ["Critical", "High", "Medium", "Low"], values: [30, 60, 90, 180] },
  { name: "Accelerated", labels: ["Critical", "High", "Medium", "Low"], values: [15, 30, 45, 90] },
], {
  x: 0.5, y: 2, w: 9, h: 4,
  barDir: "col",              // "col" = vertical bars, "bar" = horizontal
  barGrouping: "clustered",   // or "stacked"
  chartColors: ["1E2761", "B23A2F"],
  showLegend: true, legendPos: "b",
  showValue: true, dataLabelPosition: "outEnd",
  valAxisTitle: "Days", showValAxisTitle: true,
});
```

Other supported types: `pie`, `doughnut`, `line`, `area`, `scatter`, `radar`, `bubble`. You can also combine two chart types on one chart (e.g., bars + a line) by passing an array of chart definitions to `addChart`.

## 7. Slide Masters (Templates)

If you're generating many slides with a repeated layout (logo, footer, page number), define a master once and reuse it — much cleaner than repeating the same shapes on every slide:

```js
pres.defineSlideMaster({
  title: "MASTER_SLIDE",
  background: { color: "FFFFFF" },
  objects: [
    { rect: { x: 0, y: 7.1, w: "100%", h: 0.4, fill: { color: "F2F2F2" } } },
    { text: { text: "Confidential", options: { x: 0.3, y: 7.15, fontSize: 9, color: "888888" } } },
  ],
  slideNumber: { x: 12.6, y: 7.15, fontSize: 9, color: "888888" },
});

const slide = pres.addSlide({ masterName: "MASTER_SLIDE" });
```

## 8. Saving the File

```js
pres.writeFile({ fileName: "output.pptx" })
  .then(() => console.log("done"));

// In a browser context instead of Node, you'd use:
// pres.writeFile(); // triggers a download
// or pres.write("base64") to get the file as a base64 string
```

## Putting it together: a minimal but complete example

```js
const pptxgen = require("pptxgenjs");
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";

const slide = pres.addSlide();
slide.background = { color: "141B47" };

slide.addText("Q3 Revenue Review", {
  x: 0.6, y: 0.6, w: 10, h: 1,
  fontSize: 32, bold: true, color: "FFFFFF", isTextBox: true,
});

slide.addChart("bar", [
  { name: "Revenue ($M)", labels: ["Jul", "Aug", "Sep"], values: [4.2, 4.8, 5.1] },
], {
  x: 0.6, y: 2, w: 8, h: 4,
  chartColors: ["D9743A"],
  showValue: true,
});

pres.writeFile({ fileName: "q3_review.pptx" });
```

Run that with `node script.js` and you get a real `.pptx` file — no PowerPoint installation required to generate it.

## Practical notes from using it at scale

- Positioning is manual (no flexbox/grid) — you calculate `x`/`y`/`w`/`h` yourself, which is the main tradeoff for the flexibility.
- Always render to images and check visually before shipping — text overflow and off-canvas elements fail silently rather than throwing errors.
- The full API surface (every shape name, every chart option) is documented in the [GitHub README](https://github.com/gitbrent/PptxGenJS) and its `/docs` folder — worth keeping open as a reference since there are a lot of options per element type.
