/*! Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE. */
// Prints the command that takes a name off the board for good: npm run takedown -- "Some Name" 123
// The player keeps their scores as Nameless, and cannot choose another name.
import { isName } from "../js/names.js";

const [name, tag] = process.argv.slice(2);
if (!name || /[";\\$`]/.test(name) || !/^#?\d{1,4}$/.test(tag ?? "")) { console.error('Give the name and its number: npm run takedown -- "Some Name" 123'); process.exit(1); }
if (!isName(name)) console.error("Note: the game would already refuse this name.");
const who = `name = '${name.replace(/'/g, "''")}' AND tag = ${Number(tag.replace("#", ""))}`;
console.log("Run this in the server folder:\n");
console.log(`npx wrangler d1 execute tallow-board --remote --command "INSERT OR IGNORE INTO held SELECT id FROM players WHERE ${who}; UPDATE entries SET name = 'Nameless' WHERE id IN (SELECT id FROM held); UPDATE OR IGNORE players SET name = 'Nameless' WHERE id IN (SELECT id FROM held);"`);
