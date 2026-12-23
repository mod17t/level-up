SELECT d.last_name, COUNT(*) AS unpaid_count
FROM drivers d
INNER JOIN fines f ON f.driver_id = d.id
WHERE f.paid_at IS NULL
GROUP BY d.id, d.last_name
HAVING COUNT(*) >= 2
ORDER BY unpaid_count DESC, d.last_name;
