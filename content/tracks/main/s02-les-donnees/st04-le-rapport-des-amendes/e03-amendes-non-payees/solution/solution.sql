SELECT d.id,
       d.last_name,
       COUNT(f.id) AS unpaid_count,
       COALESCE(SUM(f.amount), 0) AS unpaid_total
FROM drivers d
LEFT JOIN fines f
       ON f.driver_id = d.id
      AND f.paid_at IS NULL
WHERE d.active = 1
GROUP BY d.id, d.last_name
ORDER BY unpaid_total DESC, d.last_name;
