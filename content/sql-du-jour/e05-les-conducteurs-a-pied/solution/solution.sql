SELECT d.name
FROM drivers d
LEFT JOIN vehicles v ON v.driver_id = d.id
WHERE v.id IS NULL
ORDER BY d.name;
