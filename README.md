# 🗂️ Kanban Board — Tool 5 of 30

A dependency-free, drag-and-drop **Kanban board** (Trello-style) in a single HTML
file. Built as the fifth project in a *30 tools in 30 days* "building in public"
series.

> No build step, no framework, no backend — open `index.html` and start
> organising. Your board is saved automatically in the browser.

## What it does

- 🧲 **Drag & drop** — move cards within a column to reorder, or across columns,
  using the native HTML5 Drag-and-Drop API. The drop position follows your
  cursor.
- ➕ **Add / edit / delete cards** — add a card to any column; double-click a
  card to edit it inline; click ✕ to remove it.
- 🧱 **Custom columns** — add new columns, rename them (double-click the title),
  or delete them.
- 🔢 **Live counts** — each column header shows how many cards it holds.
- 💾 **Persistence** — the whole board is serialised to `localStorage`, so it
  survives reloads. "Reset" restores the default board.

## Why it's interesting (skills demonstrated)

This project is intentionally small but shows patterns that scale to real apps:

- **Separation of logic and UI.** All state changes go through pure functions in
  a `boardOps` object that never touch the DOM. The DOM layer only *renders*
  state and *dispatches* operations through a single `update()` choke-point
  (set → persist → re-render) — the same unidirectional-data-flow idea behind
  Redux/Flux, without a library.
- **Immutability.** Every operation returns a brand-new state object, which keeps
  the data predictable and the functions trivial to test.
- **Native Drag-and-Drop.** `dragstart` / `dragover` / `drop` events plus a small
  geometry helper that computes the insertion index from the cursor's Y
  position.
- **XSS-safe rendering.** User text is written with `textContent`, never
  `innerHTML`.
- **Headless tests.** The shipped logic is unit-tested with Node + jsdom.

## Run it

Just open the file:

```bash
# clone, then:
open index.html        # macOS
# or double-click index.html in your file manager
```

No server required.

## Tests

```bash
npm install     # installs jsdom (dev dependency only)
npm test        # runs node board.test.js
```

The test suite loads the real `index.html` in jsdom and exercises every state
operation (add/edit/delete cards, cross-column and in-column moves with index
clamping, immutability, and column CRUD). Expected output:

```
board.test.js
  ✓ seed() creates three columns and no cards
  ✓ addCard appends a card and increments nextId
  ✓ addCard is immutable (does not mutate previous state)
  ✓ editCard updates only the targeted card
  ✓ deleteCard removes the card
  ✓ moveCard moves a card across columns
  ✓ moveCard reorders within a column and clamps the index
  ✓ moveCard with unknown id is a no-op
  ✓ addColumn / renameColumn / deleteColumn

9 passed
```

## Project structure

```
kanban-board-5-of-30/
├── index.html      # the app (UI + boardOps logic, single file)
├── board.test.js   # headless unit tests for boardOps
├── package.json    # test script + jsdom dev dependency
└── README.md
```

## License

MIT
