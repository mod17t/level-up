SELECT name
FROM drivers
WHERE id NOT IN (SELECT driver_id FROM vehicles)
ORDER BY name;
