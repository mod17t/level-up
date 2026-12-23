SELECT name, site
FROM cameras
WHERE last_seen_at < '2026-12-01 08:00:00' OR last_seen_at IS NULL
ORDER BY site, name;
