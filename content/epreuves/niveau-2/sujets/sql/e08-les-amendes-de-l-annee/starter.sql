SELECT d.name, COUNT(f.id) AS fines
FROM drivers d
LEFT JOIN fines f ON f.driver_id = d.id
WHERE YEAR(f.issued_on) = 2026
GROUP BY d.id, d.name
ORDER BY d.name;
