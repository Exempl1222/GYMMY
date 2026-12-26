-- GYMMY sync. Safe to run on every deploy.
-- One row per saved item (settings, a template, a workout...) per person. `data` is the item as JSON.
CREATE TABLE IF NOT EXISTS docs (
  user    TEXT    NOT NULL,   -- the name from GYMMY_KEYS, e.g. "eric"
  id      TEXT    NOT NULL,   -- settings, active, t_<id> (template), h_<id> (workout), c_<id> (custom exercise)
  data    TEXT    NOT NULL,
  updated INTEGER NOT NULL,   -- ms since 1970
  PRIMARY KEY (user, id)
);

-- Profiles created through self-signup. Only a hash of the key is kept, so a key cannot be read back.
CREATE TABLE IF NOT EXISTS users (
  name     TEXT    PRIMARY KEY,
  key_hash TEXT    NOT NULL UNIQUE,
  created  INTEGER NOT NULL
);

-- Unused single-use invites. Only a hash of the code is kept. The row is deleted when someone signs up with it.
CREATE TABLE IF NOT EXISTS invites (
  code_hash TEXT    PRIMARY KEY,
  expires   INTEGER NOT NULL   -- ms since 1970
);

-- Ideas sent from the app's suggestion bar, for the owners to review.
CREATE TABLE IF NOT EXISTS suggestions (
  user    TEXT    NOT NULL,
  id      TEXT    NOT NULL,   -- made by the app, so a retry does not store it twice
  kind    TEXT    NOT NULL,   -- exercise or general
  text    TEXT    NOT NULL,
  created INTEGER NOT NULL,   -- ms since 1970
  PRIMARY KEY (user, id)
);

-- The server's own settings. Holds the push signing key, which the server makes on first use.
CREATE TABLE IF NOT EXISTS config (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
