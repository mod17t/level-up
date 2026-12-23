SELECT COALESCE(stage_name, legal_name) AS display_name
FROM artists
ORDER BY display_name;
