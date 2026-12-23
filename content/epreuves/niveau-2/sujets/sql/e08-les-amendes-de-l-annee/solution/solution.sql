SELECT d.name, COUNT(f.id) AS fines
FROM drivers d
LEFT JOIN fines f ON f.driver_id = d.id AND f.issued_on >= '2026-01-01' AND f.issued_on < '2027-01-01'
GROUP BY d.id, d.name
ORDER BY d.name;
