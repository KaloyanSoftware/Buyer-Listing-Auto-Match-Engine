-- Seed a default agency for no-auth development mode.
-- Uses a fixed UUID so application.properties can reference it.
-- Safe to run repeatedly: skips insert if any agency already exists.
INSERT INTO agencies (id, name, country_code)
SELECT '00000000-0000-0000-0000-000000000001', 'Demo Agency', 'BG'
WHERE NOT EXISTS (SELECT 1 FROM agencies LIMIT 1);
