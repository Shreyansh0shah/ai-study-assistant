import test from "node:test";
import assert from "node:assert/strict";
import { indexPages } from "./retrieval.js";

test("keeps original page numbers and can find text after a chunk boundary", () => {
  const search = indexPages(["", "forest ".repeat(180) + "saffron flowers", "sunlight"]);
  assert.equal(search("saffron")[0].page, 2);
  assert.equal(search("page 3")[0].text, "sunlight");
  assert.throws(() => search("page 1"), /missing/);
});
test("retrieval is bounded and includes previous question context", () => {
  const search = indexPages([...Array(8).fill("Trees"), "Aurora station"]);
  assert.equal(search("what about it?", "Aurora")[0].page, 9);
  assert.equal(search("Trees").length, 5);
  assert.equal(search("summary").at(-1).page, 9);
});
test("rejects empty documents", () => assert.throws(() => indexPages(["  "]), /selectable/));
