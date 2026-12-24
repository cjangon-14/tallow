/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
// Prints the line to put in js/glass.js, so that the words themselves are never kept in the project.
//   node scripts/glass.mjs "the words" judith yesterday
import { heard, tidy } from "../js/glass.js";
import { keepers } from "../js/engine/data.js";

const [words, ...who] = process.argv.slice(2), odd = who.filter((id) => !Object.hasOwn(keepers, id));
if (tidy(words).length < 8 || !who.length || odd.length) { console.error(`Give at least 8 letters, then one or more of: ${Object.keys(keepers).join(", ")}`); process.exit(1); }
console.log(`  "${await heard(words)}": ${JSON.stringify(who)},`);
