/*
 * Headless unit tests for the pure board-state operations.
 *
 * The board logic lives inside index.html but is written as a self-contained,
 * DOM-free `boardOps` object that is exported via `module.exports` when run
 * under Node. We load it through jsdom so the exact shipped code is tested.
 *
 *   npm install            # installs jsdom (dev dependency)
 *   node board.test.js     # runs the suite
 *
 * Exit code is non-zero if any assertion fails (CI-friendly).
 */
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const { JSDOM } = require("jsdom");

// Load index.html and run its scripts in a jsdom window, then grab the
// boardOps object the app exposes on `window.__board`.
const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously" });
const ops = dom.window.__board;

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log("  ✓ " + name);
}

console.log("board.test.js");

test("seed() creates three columns and no cards", () => {
  const s = ops.seed();
  assert.strictEqual(s.columns.length, 3);
  assert.strictEqual(JSON.stringify(s.columns.map((c) => c.id)), JSON.stringify(["todo", "doing", "done"]));
  assert.strictEqual(s.columns.every((c) => c.cards.length === 0), true);
});

test("addCard appends a card and increments nextId", () => {
  const s0 = ops.seed();
  const s1 = ops.addCard(s0, "todo", "  write tests  ");
  const todo = s1.columns.find((c) => c.id === "todo");
  assert.strictEqual(todo.cards.length, 1);
  assert.strictEqual(todo.cards[0].text, "write tests"); // trimmed
  assert.strictEqual(s1.nextId, s0.nextId + 1);
});

test("addCard is immutable (does not mutate previous state)", () => {
  const s0 = ops.seed();
  const s1 = ops.addCard(s0, "todo", "a");
  assert.strictEqual(s0.columns.find((c) => c.id === "todo").cards.length, 0);
  assert.notStrictEqual(s0, s1);
});

test("editCard updates only the targeted card", () => {
  let s = ops.seed();
  s = ops.addCard(s, "todo", "old");
  const id = s.columns[0].cards[0].id;
  s = ops.editCard(s, id, "new text");
  assert.strictEqual(s.columns[0].cards[0].text, "new text");
});

test("deleteCard removes the card", () => {
  let s = ops.seed();
  s = ops.addCard(s, "todo", "doomed");
  const id = s.columns[0].cards[0].id;
  s = ops.deleteCard(s, id);
  assert.strictEqual(s.columns[0].cards.length, 0);
});

test("moveCard moves a card across columns", () => {
  let s = ops.seed();
  s = ops.addCard(s, "todo", "ship it");
  const id = s.columns[0].cards[0].id;
  s = ops.moveCard(s, id, "done", 0);
  assert.strictEqual(s.columns.find((c) => c.id === "todo").cards.length, 0);
  const done = s.columns.find((c) => c.id === "done");
  assert.strictEqual(done.cards.length, 1);
  assert.strictEqual(done.cards[0].text, "ship it");
});

test("moveCard reorders within a column and clamps the index", () => {
  let s = ops.seed();
  s = ops.addCard(s, "todo", "A");
  s = ops.addCard(s, "todo", "B");
  s = ops.addCard(s, "todo", "C");
  const idC = s.columns[0].cards[2].id;
  // Move C to the front.
  s = ops.moveCard(s, idC, "todo", 0);
  assert.strictEqual(JSON.stringify(s.columns[0].cards.map((c) => c.text)), JSON.stringify(["C", "A", "B"]));
  // Move C to a huge index -> clamped to the end.
  s = ops.moveCard(s, idC, "todo", 999);
  assert.strictEqual(JSON.stringify(s.columns[0].cards.map((c) => c.text)), JSON.stringify(["A", "B", "C"]));
});

test("moveCard with unknown id is a no-op", () => {
  const s = ops.seed();
  const out = ops.moveCard(s, "nope", "done", 0);
  assert.strictEqual(JSON.stringify(out), JSON.stringify(s));
});

test("addColumn / renameColumn / deleteColumn", () => {
  let s = ops.seed();
  s = ops.addColumn(s, "Review");
  assert.strictEqual(s.columns.length, 4);
  const newCol = s.columns[3];
  s = ops.renameColumn(s, newCol.id, "Code Review");
  assert.strictEqual(s.columns[3].title, "Code Review");
  s = ops.deleteColumn(s, newCol.id);
  assert.strictEqual(s.columns.length, 3);
});

console.log(`\n${passed} passed`);
