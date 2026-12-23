SELECT v.plate,
       DATE_FORMAT(r.filled_at, '%Y-%m') AS month,
       SUM(r.cost) AS month_cost,
       SUM(SUM(r.cost)) OVER (
         PARTITION BY v.id, YEAR(r.filled_at)
         ORDER BY DATE_FORMAT(r.filled_at, '%Y-%m')
       ) AS year_to_date
FROM refuels r
JOIN vehicles v ON v.id = r.vehicle_id
GROUP BY v.id, v.plate, YEAR(r.filled_at), DATE_FORMAT(r.filled_at, '%Y-%m')
ORDER BY v.plate, month;
