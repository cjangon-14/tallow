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

-- Progress kept for people who asked for it. Nothing here says who they are.
CREATE TABLE IF NOT EXISTS saves (
  key  TEXT    PRIMARY KEY, -- worked out from the player's six words, which never leave their device
  save TEXT    NOT NULL,
  rev  INTEGER NOT NULL,    -- goes up by one with every save, so an old copy cannot replace a newer one
  at   INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS untouched ON saves (at);
