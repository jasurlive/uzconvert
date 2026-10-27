# UzConvert

Uzbek **Latin ⇄ Cyrillic** converter. Type or paste on the left, get the result on the right.

**Live:** https://uzconvert.vercel.app

Built on the [django-react](https://github.com/jasurlive/django-react) `front/` template
(React 19 + TypeScript + Vite, React Router, react-icons, React Compiler). No backend needed.

## Features

- Latin → Cyrillic (digraphs `sh ch ts yo yu ya o' g'`, `е`/`э` by position, `yo'` → `йў`)
- Cyrillic → Latin (`ШАҲАР` → `SHAHAR`, `Шаҳар` → `Shahar`, `ер` → `yer`)
- **Swap** button: flips the direction, the result becomes the new input
- Accepts every Uzbek apostrophe: `'` `` ` `` `ʻ` `’` `‘`
- Undo / redo (direction included), clear, copy with "Copied!" feedback
- Word / character counter
- Text and direction are remembered in the browser
- Light / dark theme, sidebar on desktop, bottom bar on mobile

## Typing hints (Latin → Cyrillic)

`w`=ь · `ww`=щ `Ww`=Щ · `qw`=ы `Qw`=Ы · `ts`=ц `Ts`=Ц · `yo`=ё `Yo`=Ё · `'`=ъ

## Shortcuts

| Keys | Does |
| --- | --- |
| `Ctrl+C` | copy result (native copy when text is selected) |
| `Ctrl+X` | clear input (native cut when text is selected) |
| `Ctrl+Z` | undo |
| `Ctrl+Shift+Z`, `Ctrl+Y` | redo |
| `Ctrl+J` | toggle theme |

## Run

```bash
npm install
npm run dev          # http://localhost:1212
```

Needs Node 20.19+ or 22.12+.

| Command | Does |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` | typecheck + production build (`dist/`) |
| `npm run preview` | serve the build |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | oxlint |

## Structure

```
src/
├── ts/                    entry: main.tsx, App.tsx (routes)
└── tools/
    ├── pages/             Converter, Help, NotFound
    ├── components/        Layout, Header, Footer, ErrorBoundary
    ├── shared/            Menu (sidebar / mobile bar)
    ├── hooks/LOCAL/       useConverter, useHistory, useCopy, useShortcuts, useTheme
    ├── lib/               transliterate.ts (pure functions), hints.ts, storage.ts
    └── css/               reset, theme, page, menu, header, converter
vercel.json                SPA rewrite so /help works on reload
```

Add a page: create it in `tools/pages`, add a `<Route>` in `src/ts/App.tsx` and an item in `tools/shared/Menu.tsx`.

© 2019–present [jasurlive.uz](https://jasurlive.uz)
