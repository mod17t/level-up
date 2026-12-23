SELECT name, site
FROM cameras
WHERE last_seen_at < '2026-12-01 08:00:00'
ORDER BY site, name;
