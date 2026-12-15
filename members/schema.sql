-- Additive only. Existing Notion identities, sessions and reward tables stay authoritative.
CREATE TABLE IF NOT EXISTS slr_members (
 subject TEXT PRIMARY KEY, name TEXT NOT NULL, name_key TEXT NOT NULL UNIQUE,
 code_hash TEXT NOT NULL UNIQUE, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1)),
 operation TEXT NOT NULL UNIQUE, created INTEGER NOT NULL,
 access TEXT NOT NULL DEFAULT 'player' CHECK(access IN ('player','member'))
);
CREATE TABLE IF NOT EXISTS slr_member_profiles (
 subject TEXT PRIMARY KEY, color TEXT NOT NULL, updated INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS slr_fight_invites (
 token_hash TEXT PRIMARY KEY, creator TEXT NOT NULL, room TEXT NOT NULL,
 operation TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL,
 accepted_subject TEXT, accepted_operation TEXT, UNIQUE(creator,operation)
);
CREATE INDEX IF NOT EXISTS slr_fight_invites_creator ON slr_fight_invites(creator,created);
CREATE TABLE IF NOT EXISTS slr_game_passes (
 token_hash TEXT PRIMARY KEY, subject TEXT NOT NULL, room TEXT,
 created INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS slr_game_passes_subject ON slr_game_passes(subject,created);
CREATE TABLE IF NOT EXISTS slr_app_access_codes (
 token_hash TEXT PRIMARY KEY, creator TEXT NOT NULL, operation TEXT NOT NULL,
 created INTEGER NOT NULL, expires INTEGER NOT NULL, accepted_subject TEXT,
 UNIQUE(creator,operation)
);
CREATE INDEX IF NOT EXISTS slr_app_access_creator ON slr_app_access_codes(creator,created);
