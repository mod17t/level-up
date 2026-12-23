SELECT g.name, COUNT(*) AS repairs
FROM garages g
JOIN repairs r ON r.garage_id = g.id
GROUP BY g.id, g.name
ORDER BY repairs DESC, g.name;
