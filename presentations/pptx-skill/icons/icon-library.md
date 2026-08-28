<!-- icons/icon-library.md -->
## Icon Usage Rules

**CRITICAL: NEVER USE EMOJIS IN PRESENTATIONS**

All icons must be SVG-based using the icon library at `icons/icon-library.html`.

### Icon Usage Guidelines

1. **Reference the icon library** — All available icons are documented in `icons/icon-library.html`.
2. **Copy the SVG code** — Each icon is provided as clean SVG markup.
3. **Customize colors** — Use `stroke="#2563eb"` or other semantic colors.
4. **Maintain consistency** — All icons use 24×24 viewBox with 2px stroke.

### Example Usage

```html
<!-- CORRECT - Using SVG icon -->
<div class="icon">
  <svg viewBox="0 0 24 24">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
</div>

<!-- WRONG - Never use emojis -->
<div class="icon">✅</div>
<div class="icon">📊</div>
<div class="icon">⭐</div>
```
