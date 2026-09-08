/**
 * pptxgenjs generator for the FBC Holdings pptx-skill.
 *
 * Replaces the python-pptx builder with a native Node/PPTX generation pipeline.
 * Generates two decks from the same outlines used by the Python builder:
 *   - Deck1_Technical_Vulnerability_Management.pptx
 *   - Deck2_Postilion_Risk_Acceptance.pptx
 */

const PptxGenJS = require('pptxgenjs');
const path = require('path');
const StyleLoader = require('./style-loader');

// ---------------------------------------------------------------------------
// Layout & brand constants
// ---------------------------------------------------------------------------
const W = 13.333;
const H = 7.5;
const MARGIN = 0.55;
const CONTENT_W = W - MARGIN * 2;

const BRAND = StyleLoader.resolveBrand();
let THEME = StyleLoader.resolveTheme(StyleLoader.resolveThemes()[0], BRAND) || BRAND;
const COL = new Proxy(BRAND, {
  get(target, key) {
    return THEME && THEME[key] ? THEME[key] : target[key];
  }
});

function isDarkColor(hex) {
  if (!hex) return false;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
}

function pickTextOnColor(bg, light = COL.WHITE, dark = COL.DARK) {
  return isDarkColor(bg) ? light : dark;
}

const THEMES = StyleLoader.getThemeVariants(2);

function applyTheme(theme) {
  THEME = theme;
}

const FONT = 'Inter';
const OUT_DIR = process.env.PPTX_OUT_DIR || 'C:/Users/Administrator/generated_decks';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function addHeader(slide, title, subtitle = '') {
  slide.background = { color: COL.CONTENT_BG };
  slide.addText(title, {
    x: MARGIN,
    y: 0.42,
    w: CONTENT_W,
    h: 0.55,
    fontSize: 28,
    bold: true,
    color: COL.DARK,
    fontFace: FONT,
    isTextBox: true
  });
  if (subtitle) {
    slide.addText(subtitle, {
      x: MARGIN,
      y: 0.95,
      w: CONTENT_W,
      h: 0.35,
      fontSize: 15,
      color: COL.SLATE,
      fontFace: FONT,
      isTextBox: true
    });
  }
}

function addCallout(slide, y, h, text, fontSize = 15, bold = true) {
  const calloutFill = COL.CONTENT_BG === COL.WHITE ? COL.LIGHT : COL.WHITE;
  slide.addShape('roundRect', {
    x: MARGIN,
    y,
    w: CONTENT_W,
    h,
    fill: { color: calloutFill },
    line: { type: 'none' },
    rectRadius: 0.05
  });
  slide.addText(text, {
    x: MARGIN + 0.15,
    y: y + 0.1,
    w: CONTENT_W - 0.3,
    h: h - 0.2,
    fontSize,
    bold,
    color: bold ? COL.DARK : COL.DKGRAY,
    fontFace: FONT,
    valign: 'middle',
    isTextBox: true
  });
}

function addBullets(slide, x, y, w, h, items, fontSize = 14, color = COL.DKGRAY, numbered = false, spacing = 6, bold = false) {
  const runs = items.map((text) => ({
    text,
    options: {
      bullet: numbered ? { type: 'number', numberType: 'arabicPeriod' } : true,
      breakLine: true,
      paraSpaceAfter: spacing,
      fontSize,
      color,
      bold,
      fontFace: FONT
    }
  }));
  slide.addText(runs, { x, y, w, h, valign: 'top' });
}

function addTextbox(slide, x, y, w, h, text, fontSize, color, opts = {}) {
  slide.addText(text, {
    x,
    y,
    w,
    h,
    fontSize,
    color,
    fontFace: FONT,
    isTextBox: true,
    valign: 'top',
    ...opts
  });
}

function addKpiCards(slide, y, h, cards, colors = [COL.DARK, COL.BLUE, COL.SLATE, COL.DKGRAY]) {
  const gap = 0.25;
  const filtered = cards.filter((c) => c[0] || c[1]);
  const n = filtered.length;
  const cardW = (CONTENT_W - (n - 1) * gap) / n;
  const cardFill = COL.CONTENT_BG === COL.WHITE ? COL.LIGHT : COL.WHITE;

  filtered.forEach((card, i) => {
    const [label, value, sub] = card;
    const cx = MARGIN + i * (cardW + gap);
    slide.addShape('roundRect', {
      x: cx,
      y,
      w: cardW,
      h,
      fill: { color: cardFill },
      line: { color: COL.LIGHT, width: 1 },
      rectRadius: 0.05
    });
    slide.addText(label, {
      x: cx + 0.1,
      y: y + 0.12,
      w: cardW - 0.2,
      h: 0.28,
      fontSize: 10,
      color: COL.SLATE,
      align: 'center',
      fontFace: FONT,
      isTextBox: true
    });
    slide.addText(value, {
      x: cx + 0.1,
      y: y + 0.45,
      w: cardW - 0.2,
      h: 0.65,
      fontSize: 26,
      bold: true,
      color: colors[i % colors.length],
      align: 'center',
      valign: 'middle',
      fontFace: FONT,
      isTextBox: true
    });
    if (sub) {
      slide.addText(sub, {
        x: cx + 0.1,
        y: y + h - 0.34,
        w: cardW - 0.2,
        h: 0.22,
        fontSize: 9,
        color: COL.SLATE,
        align: 'center',
        fontFace: FONT,
        isTextBox: true
      });
    }
  });
}

function addCardsGrid(slide, y, h, cards, cols = 2) {
  const gapX = 0.3;
  const gapY = 0.25;
  const cardW = (CONTENT_W - (cols - 1) * gapX) / cols;
  const cardFill = COL.CONTENT_BG === COL.WHITE ? COL.LIGHT : COL.WHITE;

  cards.forEach((card, i) => {
    const [title, body] = card;
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = MARGIN + col * (cardW + gapX);
    const cy = y + row * (h + gapY);
    slide.addShape('roundRect', {
      x: cx,
      y: cy,
      w: cardW,
      h,
      fill: { color: cardFill },
      line: { color: COL.LIGHT, width: 1 },
      rectRadius: 0.05
    });
    slide.addText(title, {
      x: cx + 0.15,
      y: cy + 0.12,
      w: cardW - 0.3,
      h: 0.35,
      fontSize: 13,
      bold: true,
      color: COL.DARK,
      fontFace: FONT,
      isTextBox: true
    });
    slide.addText(body, {
      x: cx + 0.15,
      y: cy + 0.5,
      w: cardW - 0.3,
      h: h - 0.65,
      fontSize: 12,
      color: COL.DKGRAY,
      fontFace: FONT,
      isTextBox: true
    });
  });
}

function addTwoCol(slide, y, h, leftTitle, leftItems, rightTitle, rightItems, leftColor = COL.DARK, rightColor = COL.BLUE) {
  const gap = 0.3;
  const colW = (CONTENT_W - gap) / 2;
  const leftX = MARGIN;
  const rightX = MARGIN + colW + gap;
  const cardFill = COL.CONTENT_BG === COL.WHITE ? COL.LIGHT : COL.WHITE;

  slide.addShape('roundRect', {
    x: leftX,
    y,
    w: colW,
    h,
    fill: { color: cardFill },
    line: { color: leftColor, width: 1.5 },
    rectRadius: 0.05
  });
  slide.addText(leftTitle, {
    x: leftX + 0.2,
    y: y + 0.15,
    w: colW - 0.4,
    h: 0.35,
    fontSize: 15,
    bold: true,
    color: leftColor,
    fontFace: FONT,
    isTextBox: true
  });
  addBullets(slide, leftX + 0.2, y + 0.55, colW - 0.4, h - 0.75, leftItems, 12, COL.DKGRAY, false, 5);

  slide.addShape('roundRect', {
    x: rightX,
    y,
    w: colW,
    h,
    fill: { color: cardFill },
    line: { color: rightColor, width: 1.5 },
    rectRadius: 0.05
  });
  slide.addText(rightTitle, {
    x: rightX + 0.2,
    y: y + 0.15,
    w: colW - 0.4,
    h: 0.35,
    fontSize: 15,
    bold: true,
    color: rightColor,
    fontFace: FONT,
    isTextBox: true
  });
  addBullets(slide, rightX + 0.2, y + 0.55, colW - 0.4, h - 0.75, rightItems, 12, COL.DKGRAY, false, 5);
}

function addTable(slide, x, y, w, h, headers, rows, opts = {}) {
  const headerColor = opts.headerColor || COL.DARK;
  const altColor = opts.altColor || (COL.CONTENT_BG === COL.WHITE ? COL.LIGHT : COL.WHITE);
  const fontSize = opts.fontSize || 11;
  const colW = opts.colW || headers.map(() => w / headers.length);

  const tableRows = [
    headers.map((h) => ({
      text: h,
      options: {
        bold: true,
        color: COL.WHITE,
        fill: { color: headerColor },
        fontSize,
        fontFace: FONT
      }
    })),
    ...rows.map((row, r) =>
      row.map((cell) => {
        const cellOpts = { fontSize, color: COL.DKGRAY, fontFace: FONT };
        if (r % 2 === 1) cellOpts.fill = { color: altColor };
        return { text: String(cell), options: cellOpts };
      })
    )
  ];

  slide.addTable(tableRows, {
    x,
    y,
    w,
    h,
    colW,
    fontSize,
    color: COL.DKGRAY,
    fontFace: FONT,
    border: { type: 'solid', color: COL.WHITE, pt: 0.5 },
    autoPage: false
  });
}

function addChart(slide, x, y, w, h, categories, seriesList, names, colors, opts = {}) {
  const data = seriesList.map((values, i) => ({
    name: names[i] || '',
    labels: categories,
    values
  }));
  const chartOpts = {
    x,
    y,
    w,
    h,
    barDir: 'bar',
    barGrouping: 'clustered',
    chartColors: colors,
    showLegend: true,
    legendPos: 'b',
    showValue: true,
    dataLabelPosition: 'outEnd',
    catAxisLabelFontSize: 10,
    valAxisLabelFontSize: 10,
    dataLabelFontSize: 9,
    ...opts
  };
  slide.addChart('bar', data, chartOpts);
}

function addCover(slide, badge, title, subtitle, meta, rightYear = '2026', rightLabel = '') {
  slide.background = { color: COL.BG };
  slide.addShape('rect', {
    x: 8.2,
    y: 0,
    w: 5.133,
    h: H,
    fill: { color: COL.ACCENT },
    line: { type: 'none' }
  });
  const rightTextColor = pickTextOnColor(COL.ACCENT);

  slide.addText('FBC Holdings', {
    x: 0.7,
    y: 0.8,
    w: 7,
    h: 0.5,
    fontSize: 18,
    bold: true,
    color: COL.HEADING,
    fontFace: FONT,
    isTextBox: true
  });
  slide.addText(badge, {
    x: 0.7,
    y: 2.0,
    w: 7,
    h: 0.4,
    fontSize: 13,
    bold: true,
    color: COL.ACCENT,
    fontFace: FONT,
    isTextBox: true
  });
  slide.addText(title, {
    x: 0.7,
    y: 2.45,
    w: 7,
    h: 1.7,
    fontSize: 38,
    bold: true,
    color: COL.HEADING,
    fontFace: FONT,
    isTextBox: true
  });
  slide.addText(subtitle, {
    x: 0.7,
    y: 4.25,
    w: 7,
    h: 0.9,
    fontSize: 17,
    color: COL.SUB,
    fontFace: FONT,
    isTextBox: true
  });
  slide.addText(meta, {
    x: 0.7,
    y: 5.3,
    w: 7,
    h: 0.7,
    fontSize: 13,
    color: COL.SUB,
    fontFace: FONT,
    isTextBox: true
  });

  slide.addText(rightYear, {
    x: 8.5,
    y: 2.8,
    w: 4.5,
    h: 1.1,
    fontSize: 68,
    bold: true,
    color: rightTextColor,
    align: 'center',
    valign: 'middle',
    fontFace: FONT,
    isTextBox: true
  });
  if (rightLabel) {
    slide.addText(rightLabel, {
      x: 8.5,
      y: 3.95,
      w: 4.5,
      h: 0.6,
      fontSize: 16,
      color: rightTextColor,
      align: 'center',
      fontFace: FONT,
      isTextBox: true
    });
  }
  slide.addText('strength · diversity · service', {
    x: 8.5,
    y: 5.0,
    w: 4.5,
    h: 0.5,
    fontSize: 13,
    color: rightTextColor,
    align: 'center',
    fontFace: FONT,
    isTextBox: true
  });
}

function addClosing(slide, title, subtitle, cta, details) {
  slide.background = { color: COL.BG };
  slide.addShape('ellipse', {
    x: 6.2,
    y: 1.2,
    w: 1,
    h: 1,
    fill: { color: COL.ACCENT },
    line: { type: 'none' }
  });
  const accentText = pickTextOnColor(COL.ACCENT);
  slide.addText('FBC', {
    x: 6.2,
    y: 1.2,
    w: 1,
    h: 1,
    fontSize: 22,
    bold: true,
    color: accentText,
    align: 'center',
    valign: 'middle',
    fontFace: FONT,
    isTextBox: true
  });
  slide.addText(title, {
    x: 1,
    y: 2.5,
    w: W - 2,
    h: 1,
    fontSize: 42,
    bold: true,
    color: COL.HEADING,
    align: 'center',
    valign: 'middle',
    fontFace: FONT,
    isTextBox: true
  });
  slide.addText(subtitle, {
    x: 1,
    y: 3.5,
    w: W - 2,
    h: 0.6,
    fontSize: 19,
    color: COL.SUB,
    align: 'center',
    fontFace: FONT,
    isTextBox: true
  });
  const ctaFill = COL.ACCENT;
  const ctaText = pickTextOnColor(ctaFill);
  slide.addShape('roundRect', {
    x: 5.3,
    y: 4.3,
    w: 2.7,
    h: 0.55,
    fill: { color: ctaFill },
    line: { type: 'none' },
    rectRadius: 0.05
  });
  slide.addText(cta, {
    x: 5.3,
    y: 4.35,
    w: 2.7,
    h: 0.45,
    fontSize: 14,
    bold: true,
    color: ctaText,
    align: 'center',
    valign: 'middle',
    fontFace: FONT,
    isTextBox: true
  });
  slide.addText(details, {
    x: 1,
    y: 5.1,
    w: W - 2,
    h: 1.3,
    fontSize: 13,
    color: COL.SUB,
    align: 'center',
    fontFace: FONT,
    isTextBox: true
  });
}

// ---------------------------------------------------------------------------
// Presentation setup
// ---------------------------------------------------------------------------
function createPres() {
  const pres = new PptxGenJS();
  pres.layout = 'LAYOUT_WIDE';
  pres.author = 'FBC Holdings';
  pres.company = 'FBC Holdings';
  pres.title = 'FBC Holdings Presentation';
  pres.subject = 'Governance & Risk';

  pres.defineSlideMaster({
    title: 'CONTENT',
    background: { color: COL.CONTENT_BG },
    objects: [
      { rect: { x: 0, y: 0, w: '100%', h: 0.07, fill: { color: COL.DARK } } },
      { rect: { x: 0, y: H - 0.32, w: '100%', h: 0.32, fill: { color: COL.LIGHT } } },
      {
        text: {
          text: 'FBC Holdings',
          options: {
            x: MARGIN,
            y: H - 0.26,
            w: 3,
            h: 0.2,
            fontSize: 11,
            color: COL.DARK,
            bold: true,
            fontFace: FONT
          }
        }
      },
      {
        text: {
          text: 'strength · diversity · service',
          options: {
            x: W - 3.5,
            y: H - 0.26,
            w: 3,
            h: 0.2,
            fontSize: 11,
            color: COL.SLATE,
            align: 'right',
            fontFace: FONT
          }
        }
      }
    ]
  });

  return pres;
}

// ---------------------------------------------------------------------------
// Deck 1: Technical Vulnerability Management
// ---------------------------------------------------------------------------
function buildDeck1(theme = THEMES[0]) {
  applyTheme(theme);
  const pres = createPres();

  // Slide 1
  let slide = pres.addSlide();
  addCover(
    slide,
    'GOVERNANCE APPROVAL',
    'Technical Vulnerability Management Procedure',
    'Version 01.02 | PROC-ISMS-046\nFor approval by the Group Management Risk and Compliance Committee',
    'FBC Holdings Limited • August 2026',
    '2026',
    'AUGUST 2026'
  );

  // Slide 2
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'SESSION PURPOSE', 'One decision needed from the Committee today');
  addCallout(slide, 1.5, 0.85, 'THE ASK: Approve the revised Technical Vulnerability Management Procedure (v01.02) for adoption across FBC Holdings and all subsidiaries.', 14);
  addBullets(
    slide,
    MARGIN,
    2.55,
    CONTENT_W,
    4.2,
    [
      'Why it matters — Closes a formal ISO 27001:2022 Stage 2 audit finding (AO-007550).',
      'What changes — Clear timelines, ownership, and joint sign-off for every vulnerability.',
      'Who it applies to — FBC Holdings, FBC Bank, FBC Re, FBC Properties, FBC Securities, FBC Insurance, MicroPlan, Crown Bank.'
    ],
    17,
    COL.DKGRAY,
    true,
    10
  );

  // Slide 3
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'WHY NOW', 'Driven by an external audit finding, not a discretionary rewrite');
  addCallout(
    slide,
    1.5,
    1.3,
    'AUDIT TRIGGER: MSECB ISO/IEC 27001:2022 Stage 2 Audit\nFinding Reference: AO-007550\nApproving this procedure formally closes the finding and demonstrates management action to the certification body.',
    14
  );
  addTextbox(slide, MARGIN, 3.0, CONTENT_W, 0.35, 'GAPS THE PROCEDURE CLOSES:', 15, COL.DARK, { bold: true });
  addBullets(
    slide,
    MARGIN,
    3.35,
    CONTENT_W,
    3.5,
    [
      'No risk-based timelines — Vulnerabilities had no documented, severity-based remediation SLA.',
      'Inconsistent tracking — No standardized register for vulnerabilities and remediation actions.',
      'Single-party exceptions — Risk acceptances lacked joint Security + IT sign-off.',
      'Unformalized VAPT coverage — External penetration testing cadence was not documented.'
    ],
    15,
    COL.DKGRAY,
    false,
    8
  );

  // Slide 4
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'STEP 1: RATE THE VULNERABILITY', 'Every finding starts with an objective technical severity');
  addTable(
    slide,
    MARGIN,
    1.55,
    CONTENT_W,
    4.8,
    ['Technical Severity', 'CVSS v3/v4 Score', 'What it means'],
    [
      ['Critical', '9.0–10.0', 'Severe technical impact; remote code execution, full compromise likely'],
      ['High', '7.0–8.9', 'Significant risk; privilege escalation, major data exposure possible'],
      ['Medium', '4.0–6.9', 'Moderate risk; exploitable under certain conditions'],
      ['Low', '0.1–3.9', 'Limited risk; still tracked and remediated'],
      ['Informational', '0.0', 'No remediation SLA applies']
    ],
    { fontSize: 12 }
  );
  addTextbox(
    slide,
    MARGIN,
    6.5,
    CONTENT_W,
    0.4,
    'This is only the starting point — the same finding is then reclassified based on where the system sits.',
    12,
    COL.SLATE
  );

  // Slide 5
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'STEP 2: RECLASSIFY BY EXPOSURE', 'The same vulnerability is treated differently depending on where it lives');
  addTwoCol(
    slide,
    1.55,
    4.8,
    'INTERNAL-FACING',
    [
      'Private address (RFC 1918): 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16',
      'Severity reduced by one band — Critical to High, High to Medium, Medium stays, Low stays',
      'Remediation Priority: Standard — Full standard SLA applies to the reduced severity'
    ],
    'EXTERNAL-FACING',
    [
      "Any public / non-private IP address — reachable from outside FBC's network",
      'Severity retained in full — no reduction — The original CVSS-based rating stands as-is',
      'Remediation Priority: Accelerated — Timeline is cut to half the standard SLA — see next slide'
    ]
  );

  // Slide 6
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'STEP 3: THE REMEDIATION CLOCK', 'New, formal SLAs — and a faster clock for internet-facing systems');
  addChart(
    slide,
    MARGIN,
    1.55,
    CONTENT_W,
    4.3,
    ['Critical', 'High', 'Medium', 'Low'],
    [
      [30, 60, 90, 180],
      [15, 30, 45, 90]
    ],
    ['Standard (internal-facing)', 'Accelerated (external-facing)'],
    [COL.SLATE, COL.BLUE]
  );
  addTextbox(
    slide,
    MARGIN,
    6.05,
    CONTENT_W,
    0.6,
    'Standard timeline uses the reduced severity for internal-facing systems. Accelerated timeline retains the original severity for external-facing systems.',
    12,
    COL.SLATE
  );

  // Slide 7
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'JUDGMENT STILL APPLIES', 'Severity can be adjusted further, based on documented factors');
  addCardsGrid(slide, 1.5, 1.9, [
    [
      'Business context',
      'Does this system process customer transactions, sensitive data, or support a regulatory function?'
    ],
    [
      'Compensating controls',
      'Are firewalls, endpoint protection, or monitoring already reducing the practical risk?'
    ],
    [
      'False positive correction',
      'Confirmed and documented false positives are removed from the effective severity.'
    ],
    [
      'Exploitability',
      'Is a working exploit publicly available, or is exploitation only theoretical?'
    ]
  ]);
  addCallout(
    slide,
    5.9,
    0.75,
    'Every reclassification is documented in the Vulnerability Tracking Register — nothing is adjusted informally.',
    12
  );

  // Slide 8
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'ACCOUNTABILITY', 'No vulnerability goes unowned, and no exception has a single signature');
  addBullets(
    slide,
    MARGIN,
    1.55,
    CONTENT_W,
    3.9,
    [
      '7 days before due — Automated reminder to the responsible team and System/Asset Owner',
      'Item overdue — Logged in the Exception Report; reason, revised plan and controls required',
      'Critical/High overdue — Joint sign-off required: Information Security Management + Group IT & MIS Management',
      '30+ days overdue — Escalated to the IT Steering Committee; Group Risk engaged if risk is material'
    ],
    16,
    COL.DKGRAY,
    true,
    12
  );
  addCallout(
    slide,
    5.7,
    1.1,
    'Key governance change: exceptions now require joint approval from Information Security Management AND Group IT & MIS Management — a single sign-off is no longer sufficient.',
    13
  );

  // Slide 9
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'ONGOING ASSURANCE', 'How we confirm vulnerabilities are actually found, and actually fixed');
  addTable(
    slide,
    MARGIN,
    1.55,
    CONTENT_W,
    4.6,
    ['Activity', 'Frequency', 'Purpose'],
    [
      ['Internal vulnerability scanning', 'Monthly', 'Authenticated scans of servers, infrastructure, endpoints'],
      ['External penetration testing (VAPT)', 'Every 12 months, min.', 'Independent testing of internet-facing systems'],
      ['Pre-go-live assessment', 'Before implementation', 'New systems and material changes assessed before launch'],
      ['VAPT finding logging', 'Within 5 business days', 'Every finding entered into the Vulnerability Tracking Register'],
      ['Monthly Remediation Review', 'Monthly', 'Joint Security + IT & MIS review of status, aging, and exceptions']
    ],
    { fontSize: 11 }
  );

  // Slide 10
  slide = pres.addSlide();
  addClosing(
    slide,
    'DECISION REQUIRED',
    'Approve PROC-ISMS-046 (v01.02)',
    'Approve the procedure',
    'Reviewed by — Information Security Steering Committee\nApproval required — Chairman, ISSC + Chairman, Group Management Risk & Compliance Committee\nEffective scope — FBC Holdings and all subsidiaries\nNext review date — August 2027\nApproving this procedure formally closes ISO 27001:2022 Stage 2 audit finding AO-007550.'
  );

  return pres;
}

// ---------------------------------------------------------------------------
// Deck 2: Postilion Risk Acceptance
// ---------------------------------------------------------------------------
function buildDeck2(theme = THEMES[0]) {
  applyTheme(theme);
  const pres = createPres();

  // Slide 1
  let slide = pres.addSlide();
  addCover(
    slide,
    'RISK ACCEPTANCE RENEWAL',
    'Postilion Legacy Environment — Windows Server 2012',
    'Version 1.3 | Renewal requested through 31 December 2026',
    'FBC Holdings Limited • For Executive Approval • August 2026',
    '2026',
    'THROUGH 31 DEC'
  );

  // Slide 2
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'THE REQUEST', 'A renewal of an existing, already-managed risk — not a new exposure');
  addCallout(
    slide,
    1.5,
    0.85,
    'THE ASK: Extend the existing risk acceptance for 8 legacy Postilion servers (Windows Server 2012) from its current expiry through 31 December 2026.',
    14
  );
  addKpiCards(slide, 2.55, 1.45, [
    ['First formalised', 'Oct 2022', ''],
    ['Version', 'v1.3', 'This renewal'],
    ['Servers affected', '8', 'Windows Server 2012'],
    ['Requested expiry', '31 Dec 2026', 'Bridge to decommissioning']
  ]);
  addCallout(
    slide,
    4.25,
    0.55,
    'This is a time-bound bridge to full decommissioning — not a permanent waiver.',
    13
  );

  // Slide 3
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'THE CORE ISSUE', 'An unavoidable compatibility gap, not a neglected patch');
  addTable(
    slide,
    MARGIN,
    1.55,
    CONTENT_W,
    3.6,
    ['When', 'What happened'],
    [
      ['Oct 2023', 'Windows Server 2012 reaches End of Life — Microsoft stops all updates, patches and support'],
      ['Since then', 'Postilion cannot run on Server 2019 — Attempted upgrade causes application failure'],
      ['2025–26', 'New AA environment built & launched — Server 2019–based Active-Active Postilion is live today'],
      ['Now', 'Legacy servers kept alive for old POS — Only to serve terminals not yet migrated']
    ],
    { fontSize: 12, colW: [1.7, CONTENT_W - 1.7] }
  );
  addCallout(
    slide,
    5.35,
    0.95,
    'NET EFFECT: Because no patch will ever come from Microsoft, these servers are in continuous, unavoidable breach of the standard 30-day critical-patch SLA until they are decommissioned.',
    13
  );

  // Slide 4
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'WHAT THIS EXPOSES US TO', 'Known, unpatchable weaknesses — held at a moderate, documented risk rating');
  addTextbox(slide, MARGIN, 1.55, 4.5, 0.35, 'KEY VULNERABILITIES ON THE LEGACY SERVERS', 13, COL.DARK, { bold: true });
  addBullets(
    slide,
    MARGIN,
    1.95,
    4.5,
    2.6,
    [
      'Outdated TLS/SSL protocols (weak ciphers)',
      'Unsupported SQL Server version',
      'Remote code execution (CVE-2023-21554)',
      'Legacy encryption downgrade weaknesses'
    ],
    14,
    COL.DKGRAY,
    false,
    8
  );
  addTextbox(
    slide,
    MARGIN,
    4.75,
    CONTENT_W,
    0.45,
    'Practical implication: an attacker with the right access could exploit these to escalate privileges — with no vendor fix available, ever.',
    13,
    COL.SLATE
  );

  // Risk rating panel
  const panelFill = COL.CONTENT_BG === COL.WHITE ? COL.LIGHT : COL.WHITE;
  slide.addShape('roundRect', {
    x: 9,
    y: 1.55,
    w: 3.8,
    h: 3.8,
    fill: { color: panelFill },
    line: { type: 'none' },
    rectRadius: 0.05
  });
  addTextbox(slide, 9.2, 1.75, 3.4, 0.35, 'RISK RATING ON THE FBCH MATRIX', 11, COL.SLATE, { bold: true, align: 'center' });
  addTextbox(slide, 9.2, 2.2, 3.4, 0.8, 'MODERATE', 36, COL.BLUE, { bold: true, align: 'center' });
  addTextbox(slide, 9.2, 3.0, 3.4, 0.35, '10 out of 25', 16, COL.DKGRAY, { align: 'center' });

  // Risk scale segments
  const scaleY = 3.55;
  const scaleW = 3.4;
  const segW = scaleW / 5;
  const scaleColors = [panelFill, COL.SLATE, COL.BLUE, COL.DARK, COL.DKGRAY];
  for (let i = 0; i < 5; i++) {
    slide.addShape('rect', {
      x: 9.2 + i * segW,
      y: scaleY,
      w: segW,
      h: 0.25,
      fill: { color: scaleColors[i] },
      line: { type: 'none' }
    });
  }
  // Marker
  slide.addShape('triangle', {
    x: 9.2 + (10 / 25) * scaleW - 0.1,
    y: scaleY - 0.25,
    w: 0.2,
    h: 0.25,
    fill: { color: COL.DKGRAY },
    line: { type: 'none' }
  });
  addTextbox(slide, 9.2, scaleY + 0.35, scaleW, 0.4, '1-2   3-5   6-10   11-16   17-25', 10, COL.SLATE, { align: 'center' });

  addCallout(
    slide,
    5.9,
    0.75,
    'Acceptance treatment: Accept with option of treatment — consistent with holding this risk under active compensating controls while migration completes.',
    12
  );

  // Slide 5
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, "WHY THIS HASN'T ALREADY CLOSED", 'The fix exists — the blocker is physical, not technical');
  addTwoCol(
    slide,
    1.55,
    3.5,
    'ALREADY DONE',
    [
      'Windows Server 2019 Active-Active Postilion environment — Live and operational today, running fully upgraded, supported software.'
    ],
    'STILL IN PROGRESS',
    [
      '3,685 POS terminals nationwide — Must be migrated manually, terminal-by-terminal, on-site by the Merchant Support team.'
    ],
    COL.DARK,
    COL.BLUE
  );
  addCallout(
    slide,
    5.35,
    0.85,
    'BOTTOM LINE: This is a logistics timeline, not a technology gap. The replacement platform works; getting every physical terminal in the country onto it is what takes time.',
    13
  );

  // Slide 6
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'MIGRATION PROGRESS', 'Position as at 22 July 2026');
  addKpiCards(slide, 1.5, 1.25, [
    ['MID migration complete', '64.75%', ''],
    ['TID migration complete', '44%', ''],
    ['Target completion', '30 Sep 2026', '']
  ]);
  addChart(
    slide,
    MARGIN,
    4.1,
    CONTENT_W,
    2.75,
    ['Harare North', 'Harare South', 'Mutare', 'Gweru', 'Bulawayo A', 'Masvingo', 'Harare East', 'Bulawayo B', 'Chitungwiza', 'Kwekwe', 'CBD South'],
    [[27.0, 28.9, 44.8, 45.8, 51.7, 52.1, 60.7, 60.7, 69.9, 79.8, 86.0]],
    ['MID migration completion by zone (%)'],
    [COL.BLUE]
  );

  // Slide 7
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'HOLDING THE LINE', 'Compensating controls active on the legacy servers today');
  addBullets(
    slide,
    MARGIN,
    1.55,
    CONTENT_W,
    4.0,
    [
      'Continuous monitoring — Known exploits for the OS are continually reviewed and identified',
      'Current anti-virus — Endpoint protection kept up to date on all legacy servers',
      'Backup & restore points — Verified configuration to enable fast recovery if needed',
      'Firewalls — Network-layer filtering of traffic to and from the legacy environment',
      'Darktrace — Automatically blocks / quarantines machines showing malicious traffic'
    ],
    17,
    COL.DKGRAY,
    false,
    10
  );
  addCallout(
    slide,
    5.7,
    0.9,
    "These controls contain the risk — they don't eliminate it. That's why this is a time-bound acceptance, not a permanent waiver.",
    13
  );

  // Slide 8
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'GOVERNANCE TRAIL', 'Already reviewed and supported at every level below the Board');
  addTable(
    slide,
    MARGIN,
    1.55,
    CONTENT_W,
    4.8,
    ['Reviewer', 'Role', 'Date', 'Status'],
    [
      ['Belinda Ncube', 'Head, Information Security', '28/07/2026', 'Supported'],
      ['Denis Mundida', 'Head, Retail Banking & e-Commerce', '05/08/2026', 'Supported'],
      ['Tawanda Kambani', 'Divisional Director, Group IT&MIS', '30/07/2026', 'Supported'],
      ['Edmore Bere', 'Head, Group Risk', '19/08/2026', 'Supported'],
      ['Mubaiwa Mubayiwa', 'Managing Director, FBC Bank', '20/08/2026', 'Approved'],
      ['Abel Magwaza', 'Group Finance Director', '—', 'Awaiting']
    ],
    { fontSize: 12 }
  );

  // Slide 9
  slide = pres.addSlide();
  addClosing(
    slide,
    'DECISION REQUIRED',
    'Approve the risk acceptance renewal',
    'Approve the renewal',
    'Renewal period — Through 31 December 2026\nMigration target — Terminal migration complete by 30 September 2026\nDecommissioning — Legacy servers decommissioned immediately after migration completes\nOutstanding sign-off — Managing Director (received) + Group Finance Director\nThis is a bridge to closure, not an open-ended exception — decommissioning is the defined end state.'
  );

  return pres;
}

// ---------------------------------------------------------------------------
// Deck 3: Cyber Threat Intelligence Procedure Review
// ---------------------------------------------------------------------------
function buildDeck3(theme = THEMES[0]) {
  applyTheme(theme);
  const pres = createPres();

  // Slide 1
  let slide = pres.addSlide();
  addCover(
    slide,
    'CTI PROCEDURE REVIEW',
    'Cyber Threat Intelligence Procedure',
    'Version 01.03 | Operationalizes CTI Policy v01.01',
    'ISO/IEC 27001:2022 Control 5.7 | FBC Holdings Limited • August 2026',
    '2026',
    'ISSC REVIEW'
  );

  // Slide 2
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'PURPOSE & SCOPE', 'Why this procedure exists and who it is for');
  addCallout(
    slide,
    1.55,
    0.95,
    'THE POLICY SAYS WHAT AND WHY. THIS PROCEDURE SAYS HOW. It turns CTI Policy v01.01 into a structured, repeatable workflow for the Trendwatching Team, SOC Team, and Information Security Manager.',
    14
  );
  addBullets(
    slide,
    MARGIN,
    2.7,
    CONTENT_W,
    3.7,
    [
      'Target audience — Trendwatching, SOC, and Information Security; a technical operating guide, not a general staff document.',
      'ISO/IEC 27002:2022 Control 5.7 — Threat Intelligence implementation evidence.',
      'Publication & control — Hosted on Information Security SharePoint with version control; changes trigger team notifications and are reviewed in quarterly meetings.'
    ],
    16,
    COL.DKGRAY,
    false,
    10
  );

  // Slide 3
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'OPERATIONAL PROCESS FLOW — STEPS 1 & 2', 'Collection and analysis turn external intelligence into internal risk');
  addCardsGrid(slide, 1.55, 1.3, [
    [
      '1. Collection',
      'Operationalizes Policy 5.2: defines exact tools — Darktrace, FortiSIEM, ESET Inspect, Mastercard RiskRecon, SWIFT ISAC, etc.'
    ],
    [
      '2. Validation',
      'Cross-reference multiple sources to confirm a threat is real before any action.'
    ],
    [
      '3. Relevance',
      'Check if the threat affects our specific technology stack (e.g., Oracle 19c, M365).'
    ],
    [
      '4. Asset Correlation',
      'Use FortiSIEM to see if IoCs have already touched our assets — the moment external intel becomes internal risk.'
    ]
  ]);
  addCallout(
    slide,
    4.45,
    0.85,
    'Prioritization — Critical threats that survive validation, relevance, and asset correlation trigger immediate escalation.',
    13
  );
  addTextbox(
    slide,
    MARGIN,
    5.55,
    CONTENT_W,
    0.45,
    'ISO/IEC 27002:2022 Control 5.7 — these steps implement the collection and analysis phases of the threat-intelligence lifecycle.',
    13,
    COL.SLATE
  );

  // Slide 4
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'OPERATIONAL PROCESS FLOW — STEPS 3, 4 & 5', 'Dissemination, action, and reporting close the loop');
  addTable(
    slide,
    MARGIN,
    1.55,
    CONTENT_W,
    2.2,
    ['TLP Level', 'Distribution Rule', 'Example Channel'],
    [
      ['TLP:RED', 'Encrypted message only', 'Secure briefing'],
      ['TLP:AMBER', 'Limited distribution', 'SOC + InfoSec'],
      ['TLP:GREEN', 'Industry forums / community', 'Banking sector ISACs'],
      ['TLP:CLEAR', 'Public disclosure', 'Public advisories']
    ],
    { fontSize: 12, colW: [1.8, 5.0, 5.43] }
  );
  addBullets(
    slide,
    MARGIN,
    3.95,
    CONTENT_W,
    1.3,
    [
      'Step 4 — Action & Response: Emergency change for high-priority threats; feed IoCs into FortiSIEM and Darktrace for automated blocking.',
      'Step 5 — Reporting Lifecycle: Weekly operational report (SOC → InfoSec Manager); monthly strategic report (Trendwatching → Risk & Compliance → risk register).'
    ],
    15,
    COL.DKGRAY,
    false,
    8
  );
  addCallout(
    slide,
    5.45,
    0.85,
    'TLP:RED or TLP:AMBER reports on active exploits in critical infrastructure trigger joint emergency change authorization.',
    13
  );

  // Slide 5
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'ROLES & RESPONSIBILITIES', 'Procedural tasks aligned to policy roles');
  addTable(
    slide,
    MARGIN,
    1.55,
    CONTENT_W,
    3.6,
    ['Role', 'Procedural Task', 'Output'],
    [
      ['Trendwatching Team', 'Continuous monitoring and logging', 'Trendwatching Report'],
      ['SOC Team', 'Technical analysis, correlation, control tuning', 'Incident / action logs'],
      ['Risk & Compliance', 'Update corporate risk register', 'Risk register entries'],
      ['Information Security Manager', 'Own procedure, review, and training', 'Updated procedure version']
    ],
    { fontSize: 12, colW: [2.4, 5.0, 4.83] }
  );
  addCallout(
    slide,
    5.45,
    0.75,
    'Monthly feedback from SOC to Trendwatching closes the evaluation loop and drives procedure updates.',
    13
  );

  // Slide 6
  slide = pres.addSlide({ masterName: 'CONTENT' });
  addHeader(slide, 'SAMPLE WORKFLOW & DOCUMENT MANAGEMENT', 'A concrete example and lifecycle governance');
  addCardsGrid(slide, 1.55, 1.4, [
    [
      'Financial scam mitigation',
      'A card fraud / phishing scenario walks through all five steps, making the abstract process concrete for training and audit.'
    ],
    [
      'Feedback loop',
      'SOC feedback led to removal of a noisy OSINT feed in version 01.03 — documented in the change history.'
    ],
    [
      'Annual review',
      'Information Security Manager compares the procedure against the CTI Policy, technology stack, and team feedback.'
    ],
    [
      'Version control',
      'Changes are logged; review outcomes are recorded even when the result is "Reviewed, no changes required."'
    ]
  ]);
  addCallout(
    slide,
    4.85,
    1.0,
    'Document management operationalizes Policy 9.0: ownership, annual review, and mandated re-review on major changes keep the procedure aligned with practice and policy.',
    13
  );

  return pres;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const outDir = OUT_DIR;
  const fs = require('fs');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  for (const theme of THEMES) {
    const deck1 = buildDeck1(theme);
    await deck1.writeFile({ fileName: path.join(outDir, `Deck1_Technical_Vulnerability_Management_${theme.suffix}.pptx`) });

    const deck2 = buildDeck2(theme);
    await deck2.writeFile({ fileName: path.join(outDir, `Deck2_Postilion_Risk_Acceptance_${theme.suffix}.pptx`) });

    const deck3 = buildDeck3(theme);
    await deck3.writeFile({ fileName: path.join(outDir, `Deck3_Cyber_Threat_Intelligence_${theme.suffix}.pptx`) });

    console.log(`Generated ${theme.name}`);
  }

  console.log('PPTX files saved to', outDir);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
