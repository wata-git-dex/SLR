-- Capability only; existing notification preferences remain unchanged.
ALTER TABLE subscriptions ADD COLUMN announcement_capable INTEGER NOT NULL DEFAULT 0 CHECK(announcement_capable IN (0,1));
