-- One row for each player on each daily night. No accounts, emails, typed names or addresses.
CREATE TABLE IF NOT EXISTS entries (
  day    INTEGER NOT NULL,
  id     TEXT    NOT NULL, -- a random number made by the player's browser, never shown to anyone
  name   TEXT    NOT NULL, -- picked from the lists in js/names.js
  score  INTEGER NOT NULL,
  t      INTEGER NOT NULL,
  kills  INTEGER NOT NULL,
  bosses INTEGER NOT NULL,
  won    INTEGER NOT NULL,
  at     INTEGER NOT NULL,
  PRIMARY KEY (day, id)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS standing ON entries (day, score DESC, at);
