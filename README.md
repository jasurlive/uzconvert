# UzConvert

Uzbek **Latin ⇄ Cyrillic** converter. Type or paste on the left, get the result on the right.

**Live:** https://uzconvert.vercel.app

Built on the [django-react](https://github.com/jasurlive/django-react) `front/` template
(React 19 + TypeScript + Vite, React Router, react-icons, React Compiler). No backend needed.

## Features

- Latin → Cyrillic and Cyrillic → Latin, **Swap** flips direction (result becomes the input)
- **Smart conversion for large texts** (word-level, `src/lib/transliterate.ts` + `src/lib/lexicon.ts`):
  - `ts` is `тс` for native t + s (`ketsa` → кетса, `aytsin` → айтсин) and `ц` in loanwords (`militsiya`, `protsent`, `kontsert`, `abzats`)
  - official-Latin `s` for ц: `sirk` → цирк, `konsert` → концерт, `stansiya` → станция, `aksiya` → акция
  - lost `ь` / `ъ`: `aprel` → апрель (`aprelda` → апрелда), `kompyuter` → компьютер, `obyekt` → объект, `Vasilyev` → Васильев
  - apostrophes as quotes stay quotes (`'yaxshi'` → `'яхши'`), `tog'` → тоғ, `Is'hoq` → Исҳоқ
  - URLs, emails, @mentions, Roman numerals (`XXI`) and English-looking words (`Facebook`, `iPhone`) are left alone
  - Cyrillic → Latin follows the official rules: `цирк` → sirk, `милиция` → militsiya, `объект` → obyekt; `o'` or `oʻ` style
- ~1,100 built-in loanwords and names (`src/lib/words.ts`, written in Cyrillic, checked both ways by `tests/words.test.ts`)
- **Check words**: words the converter guessed on are listed under the result; one click fixes every occurrence and saves it
- **Dictionary** page: your own spellings, also cover suffixes (`spetsnaz` → `spetsnazlar`), used in both directions
- Open / drop a `.txt` file, download the result, undo / redo, copy, word counter
- Text, settings and dictionary stay in the browser
- 7 themes, collapsible sidebar on desktop, floating bar on mobile (latest [django-react](https://github.com/jasurlive/django-react) template)

## Typing hints (Latin → Cyrillic)

`w`=ь · `ww`=щ `Ww`=Щ · `qw`=ы `Qw`=Ы · `ts`=ц at the start of a word / in loanwords · `yo`=ё `Yo`=Ё · `'` between letters=ъ

## Shortcuts

| Keys | Does |
| --- | --- |
| `Ctrl+C` | copy result (native copy when text is selected) |
| `Ctrl+X` | clear input (native cut when text is selected) |
| `Ctrl+Z` | undo |
| `Ctrl+Shift+Z`, `Ctrl+Y` | redo |
| `Ctrl+O` | open a .txt file |
| `Ctrl+S` | download the result |
| `Ctrl+J` | next theme |
| `` ` `` | collapse / expand the sidebar |

## Run

```bash
npm install
npm run dev          # http://localhost:1212
```

Needs Node 22.18+ (tests run TypeScript directly).

| Command | Does |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` | typecheck + production build (`dist/`) |
| `npm run preview` | serve the build |
| `npm run typecheck` | `tsc -b` |
| `npm run lint` | oxlint |
| `npm test` | converter tests (`tests/`) |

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
