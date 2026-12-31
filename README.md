# itfromqudit.github.io

Website of the **It from Qudit Lab**: the origin of the fundamental forces of
nature from a quantum-information point of view, with qudits (d = 2 and d > 2)
as the building blocks of discrete and continuous lattice gauge theories,
spin models and more.

A static site for GitHub Pages: no build step. Push to the `main` branch of
the `itfromqudit/itfromqudit.github.io` repository and it is served at
<https://itfromqudit.github.io>.

## Layout

```
index.html            landing page
favicon.svg           the |it⟩ mark on ink
css/site.css          palette (dark default, light via data-theme), layout
css/fonts.css         self-hosted IBM Plex Sans + Source Serif 4 (OFL)
fonts/                the font files
js/theme.js           light/dark switch, remembered in localStorage ("ifq-theme")
js/field.js           the background lattice and its wave packets
js/glyphs.js          physics drawings on the lattice (Z_d clock, string breaking, ...)
js/site.js            entrance animation, top bar
assets/logo/          logo: TikZ source + PDF (page 1 light, page 2 dark), SVG marks
```

## Editing

- **Colours:** the variables at the top of `css/site.css` (`--accent`, `--bg`, ...).
  `--dot` and `--dot-hot` colour the lattice.
- **Drawings beside the title:** the `<i class="glyph" data-glyph="...">` elements
  in `index.html`; their positions are the `.c-*` rules in `css/site.css`.
- **Text:** directly in `index.html`.
