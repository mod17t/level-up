SELECT g.name, COUNT(r.id) AS repairs
FROM garages g
LEFT JOIN repairs r ON r.garage_id = g.id
GROUP BY g.id, g.name
ORDER BY repairs DESC, g.name;
