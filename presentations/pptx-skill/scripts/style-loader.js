'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function loadFile(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function fileExists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

function parseStyleBlocks(html) {
  const css = [];
  const re = /<style[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = re.exec(html)) !== null) css.push(m[1]);
  return css.join('\n');
}

function removeAtRules(css, name) {
  const lowerName = name.toLowerCase();
  let out = '';
  let i = 0;
  while (true) {
    const idx = css.toLowerCase().indexOf(`@${lowerName}`, i);
    if (idx === -1) {
      out += css.slice(i);
      break;
    }
    out += css.slice(i, idx);
    const brace = css.indexOf('{', idx);
    if (brace === -1) {
      i = idx + 1;
      continue;
    }
    let depth = 1;
    let j = brace + 1;
    while (j < css.length && depth > 0) {
      if (css[j] === '{') depth++;
      else if (css[j] === '}') depth--;
      j++;
    }
    i = j;
  }
  return out;
}

function parseDeclarations(block) {
  const props = {};
  block.split(';').forEach((piece) => {
    const [k, ...rest] = piece.split(':');
    if (!k || rest.length === 0) return;
    props[k.trim().toLowerCase()] = rest.join(':').trim();
  });
  return props;
}

function parseCss(css) {
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const cleaned = removeAtRules(noComments, 'keyframes');
  const rules = {};
  const re = /([^{]+)\{([^}]+)\}/g;
  let m;
  while ((m = re.exec(cleaned)) !== null) {
    const selector = m[1].trim();
    const declarations = m[2];
    rules[selector] = { ...rules[selector], ...parseDeclarations(declarations) };
  }
  return rules;
}

function parseHex(value) {
  if (!value) return null;
  const m = String(value).match(/#([0-9A-Fa-f]{3,8})\b/);
  if (!m) return null;
  let hex = m[1].toUpperCase();
  if (hex.length === 3) return hex.split('').map((c) => c + c).join('');
  if (hex.length === 4) return null;
  if (hex.length === 6) return hex;
  if (hex.length === 8) return hex.slice(2);
  return null;
}

function firstGradientColor(value) {
  const m = String(value).match(/#([0-9A-Fa-f]{3,8})\b/);
  return m ? parseHex(m[0]) : null;
}

function dominantColor(decls) {
  if (decls['background-color']) {
    const c = parseHex(decls['background-color']);
    if (c) return c;
  }
  if (decls['background']) {
    const c = parseHex(decls['background']);
    if (c) return c;
    const g = firstGradientColor(decls['background']);
    if (g) return g;
  }
  if (decls['background-image']) {
    const g = firstGradientColor(decls['background-image']);
    if (g) return g;
  }
  return 'FFFFFF';
}

function hexBrightness(hex) {
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function mixWithWhite(hex, weight = 0.85) {
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const nr = Math.round(r * (1 - weight) + 255 * weight);
  const ng = Math.round(g * (1 - weight) + 255 * weight);
  const nb = Math.round(b * (1 - weight) + 255 * weight);
  return `${nr.toString(16).padStart(2, '0')}${ng.toString(16).padStart(2, '0')}${nb.toString(16).padStart(2, '0')}`.toUpperCase();
}

function defaultBrand() {
  return {
    navy: '0B4394',
    cyan: '00A3E0',
    steel: '4D6E9F',
    ice: 'E1F3FD',
    charcoal: '2D2D2D',
    white: 'FFFFFF'
  };
}

function resolveBrand() {
  const brand = defaultBrand();
  if (!fileExists('references/fbc-brand-guide.html')) return brand;
  const html = loadFile('references/fbc-brand-guide.html');
  const rules = parseCss(parseStyleBlocks(html));
  const swatchMap = {
    'swatch-navy': 'navy',
    'swatch-cyan': 'cyan',
    'swatch-steel': 'steel',
    'swatch-ice': 'ice',
    'swatch-charcoal': 'charcoal',
    'swatch-white': 'white'
  };
  Object.entries(swatchMap).forEach(([cls, name]) => {
    const props = rules[`.${cls}`];
    if (props && props['background']) {
      const c = parseHex(props['background']);
      if (c) brand[name] = c;
    }
  });
  return brand;
}

function resolveThemes() {
  if (!fileExists('references/fbc-background-themes.html')) return [];
  const html = loadFile('references/fbc-background-themes.html');
  const css = parseStyleBlocks(html);
  const rules = parseCss(css);

  const classMeta = {};
  const commentRe = /\/\*[^*]*THEME\s+(\d+)[:\s]+([^\*]+?)\s*\*\//g;
  let m;
  while ((m = commentRe.exec(html)) !== null) {
    const number = parseInt(m[1], 10);
    const name = m[2].trim();
    const after = html.slice(m.index + m[0].length);
    const cm = after.match(/\.(theme-[\w-]+)\s*\{/);
    if (cm) classMeta[cm[1]] = { number, name };
  }

  const themes = {};
  Object.keys(rules).forEach((selector) => {
    const mainMatch = selector.match(/^\.(theme-[\w-]+)(?:::(?:before|after))?$/);
    const mockMatch = selector.match(/^\.(theme-[\w-]+)\s+\.(mock-(title|line|text|corner))$/);
    if (!mainMatch && !mockMatch) return;

    const cls = (mainMatch && mainMatch[1]) || (mockMatch && mockMatch[1]);
    // Only keep themes that are declared by a "THEME N: Name" comment block.
    if (!classMeta[cls]) return;

    if (!themes[cls]) {
      themes[cls] = {
        class: cls,
        colors: {},
        meta: classMeta[cls]
      };
    }

    const props = rules[selector];
    if (mainMatch) {
      // Only the base theme class sets the slide background.
      if (selector === `.${cls}`) {
        const bg = dominantColor(props);
        if (bg) themes[cls].bg = bg;
      } else {
        const pseudoAccent = firstGradientColor(props['background']) || parseHex(props['background-color']);
        if (pseudoAccent) themes[cls].colors.pseudoAccent = pseudoAccent;
      }
    } else if (mockMatch) {
      const mock = mockMatch[3];
      if (mock === 'title' && props['color']) themes[cls].colors.title = parseHex(props['color']);
      if (mock === 'text' && props['color']) themes[cls].colors.text = parseHex(props['color']);
      if (mock === 'corner' && props['color']) themes[cls].colors.corner = parseHex(props['color']);
      if (mock === 'line' && (props['background'] || props['background-color'])) {
        const c = parseHex(props['background']) || parseHex(props['background-color']);
        if (c) themes[cls].colors.line = c;
      }
    }
  });

  return Object.values(themes).sort((a, b) => (a.meta.number || 0) - (b.meta.number || 0));
}

function resolveTheme(theme, brand) {
  const b = brand || resolveBrand();
  const bg = theme.bg || 'FFFFFF';
  const isDark = hexBrightness(bg) < 0.5;
  const heading = theme.colors.title || (isDark ? b.white : b.charcoal);
  const sub = theme.colors.text || (isDark ? b.ice : b.steel);
  const accent = theme.colors.line || (isDark ? b.ice : b.cyan);
  const contentBg = isDark ? b.ice : hexBrightness(bg) > 0.95 ? bg : mixWithWhite(bg, 0.9);

  return {
    name: theme.meta.name,
    class: theme.class,
    suffix: theme.meta.name.replace(/\s+/g, '_').replace(/[^A-Za-z0-9_]/g, ''),
    DARK: b.navy,
    BLUE: b.cyan,
    SLATE: b.steel,
    LIGHT: b.ice,
    DKGRAY: b.charcoal,
    WHITE: b.white,
    BG: bg,
    CONTENT_BG: contentBg,
    HEADING: heading,
    SUB: sub,
    ACCENT: accent,
    isDark,
    raw: theme
  };
}

function parsePx(value) {
  if (!value) return null;
  const m = String(value).match(/([\d.]+)px/);
  return m ? parseFloat(m[1]) : null;
}

function resolveTypography() {
  if (!fileExists('references/typography-system.html')) return {};
  const html = loadFile('references/typography-system.html');
  const css = parseStyleBlocks(html);
  const rules = parseCss(css);
  const scale = {};
  const typeRe = /^\.(heading-h[1-6]|heading-h[1-6]-alt|body-large(?:-medium)?|body-base(?:-medium)?|body-small(?:-medium)?|body-caption(?:-medium)?|body-micro(?:-medium)?|text-hero(?:-light)?|text-display(?:-light)?|text-quote)(?:\s|$)/;
  Object.entries(rules).forEach(([selector, props]) => {
    const m = selector.match(typeRe);
    if (!m) return;
    scale[m[1]] = {
      fontSize: parsePx(props['font-size']),
      fontWeight: props['font-weight'] || '400',
      color: parseHex(props['color']) || '2D2D2D',
      lineHeight: parseFloat(props['line-height']) || 1.3
    };
  });
  return scale;
}

function getThemeVariants(count = 2) {
  const brand = resolveBrand();
  const themes = resolveThemes().map((t) => resolveTheme(t, brand));
  const picked = [];
  const dark = themes.find((t) => t.isDark);
  const light = themes.find((t) => !t.isDark);
  if (light) picked.push(light);
  if (dark && (!light || dark.class !== light.class)) picked.push(dark);
  for (const t of themes) {
    if (picked.length >= count) break;
    if (!picked.find((p) => p.class === t.class)) picked.push(t);
  }
  return picked;
}

function loadStyles() {
  const brand = resolveBrand();
  return {
    brand,
    themes: resolveThemes().map((t) => resolveTheme(t, brand)),
    typography: resolveTypography()
  };
}

module.exports = {
  loadStyles,
  resolveBrand,
  resolveThemes,
  resolveTheme,
  getThemeVariants,
  resolveTypography,
  parseHex,
  hexBrightness
};
