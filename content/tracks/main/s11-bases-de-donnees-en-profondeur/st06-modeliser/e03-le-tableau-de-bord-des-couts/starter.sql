SELECT a.name AS agency,
       v.plate,
       SUM(f.cost) AS fuel_cost,
       SUM(r.cost) AS repair_cost,
       SUM(f.cost) + SUM(r.cost) AS total_cost
FROM vehicles v
JOIN agencies a ON a.id = v.agency_id
LEFT JOIN refuels f ON f.vehicle_id = v.id
LEFT JOIN repairs r ON r.vehicle_id = v.id
GROUP BY a.name, v.plate
ORDER BY agency, total_cost DESC;
