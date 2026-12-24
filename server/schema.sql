-- Tallow. Copyright (c) 2026 Cj Angon. All rights reserved. See LICENSE.
-- One row for each player on each daily night. No accounts, emails or addresses.
CREATE TABLE IF NOT EXISTS entries (
  day    INTEGER NOT NULL,
  id     TEXT    NOT NULL, -- a random number made by the player's browser, never shown to anyone
  name   TEXT    NOT NULL, -- typed or picked by the player, and checked by js/names.js
  score  INTEGER NOT NULL,
  t      INTEGER NOT NULL,
  kills  INTEGER NOT NULL,
  bosses INTEGER NOT NULL,
  won    INTEGER NOT NULL,
  at     INTEGER NOT NULL,
  PRIMARY KEY (day, id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS standing ON entries (day, score DESC, at);
CREATE INDEX IF NOT EXISTS theirs ON entries (id);

-- Whose name is whose. The name and number together belong to one player.
CREATE TABLE IF NOT EXISTS players (
  id   TEXT    PRIMARY KEY, -- the same random number as in entries
  name TEXT    NOT NULL,
  tag  INTEGER NOT NULL,
  at   INTEGER NOT NULL,    -- when they last wrote on the board
  UNIQUE (name, tag)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS seen ON players (at);

-- Players whose name was taken down. They keep their scores, but cannot choose another name.
CREATE TABLE IF NOT EXISTS held (id TEXT PRIMARY KEY) WITHOUT ROWID;

-- How many scores there are in each band of 250, so that nobody has to be counted to know where somebody stands.
-- The weeks added up are here too, from 900001. Day 0 is how many saves there are.
CREATE TABLE IF NOT EXISTS tally (
  day  INTEGER NOT NULL,
  band INTEGER NOT NULL,
  n    INTEGER NOT NULL,
  PRIMARY KEY (day, band)
) WITHOUT ROWID;

-- Every daily night of a week added up, for each player. Weeks are counted from the one the first daily night was in.
CREATE TABLE IF NOT EXISTS weeks (
  week   INTEGER NOT NULL,
  id     TEXT    NOT NULL,
  score  INTEGER NOT NULL,
  nights INTEGER NOT NULL,
  dawns  INTEGER NOT NULL,
  last   INTEGER NOT NULL,
  PRIMARY KEY (week, id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS leading ON weeks (week, score DESC, last);

-- Progress kept for people who asked for it. Nothing here says who they are.
CREATE TABLE IF NOT EXISTS saves (
  key  TEXT    PRIMARY KEY, -- worked out from the player's six words, which never leave their device
  save TEXT    NOT NULL,
  rev  INTEGER NOT NULL,    -- goes up by one with every save, so an old copy cannot replace a newer one
  at   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS untouched ON saves (at);

-- Counts it all again from the scores themselves. This is what fills the two tables above the first time.
DELETE FROM weeks;
INSERT INTO weeks SELECT (day - (day + 1) % 7 + 1) / 7 + 1, id, SUM(score), COUNT(*), SUM(won), MAX(at) FROM entries WHERE day < 500000 GROUP BY 1, 2;
DELETE FROM tally;
INSERT INTO tally SELECT day, score / 250, COUNT(*) FROM entries GROUP BY 1, 2;
INSERT INTO tally SELECT 900000 + week, score / 250, COUNT(*) FROM weeks GROUP BY 1, 2;
INSERT INTO tally SELECT 0, 0, COUNT(*) FROM saves;
