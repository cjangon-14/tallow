/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
import test from "node:test";
import assert from "node:assert/strict";
import { answers, heard, tell, tidy } from "../js/glass.js";
import { keepers } from "../js/engine/data.js";
import { mergeSave, toCode, fromCode } from "../js/store.js";

test("the window lets people in for the right words, once, and they stay", async () => {
  const s = mergeSave({ stubs: 40 }), known = { [await heard("only for this test")]: ["judith", "yesterday", "nobody"] };
  assert.equal(await tell(s, "", known), null); assert.equal(await tell(s, "something else", known), null); assert.deepEqual(s.keepers, ["maud"]);
  assert.deepEqual(await tell(s, "  Only, FOR this-test! ", known), ["judith", "yesterday"]); assert.deepEqual(await tell(s, "only for this test", known), []);
  assert.deepEqual(mergeSave(JSON.parse(JSON.stringify(s))).keepers, ["maud", "judith", "yesterday"]); assert.deepEqual(fromCode(toCode(s)).keepers, s.keepers); assert.equal(s.stubs, 40);
});
test("what it is waiting for is not written down, and only gives what there is", () => {
  assert.equal(tidy("A b-C 1!"), "abc1"); for (const [k, who] of Object.entries(answers)) { assert.match(k, /^[0-9a-f]{64}$/); assert.ok(who.every((id) => Object.hasOwn(keepers, id))); }
});
