WITH fuel AS (
  SELECT vehicle_id, SUM(cost) AS cost
  FROM refuels
  WHERE filled_at >= '2027-01-01' AND filled_at < '2028-01-01'
  GROUP BY vehicle_id
),
repair AS (
  SELECT vehicle_id, SUM(cost) AS cost
  FROM repairs
  WHERE done_on >= '2027-01-01' AND done_on < '2028-01-01'
  GROUP BY vehicle_id
),
costs AS (
  SELECT a.id AS agency_id,
         a.name AS agency,
         v.plate,
         COALESCE(fuel.cost, 0) AS fuel_cost,
         COALESCE(repair.cost, 0) AS repair_cost,
         COALESCE(fuel.cost, 0) + COALESCE(repair.cost, 0) AS total_cost
  FROM vehicles v
  JOIN agencies a ON a.id = v.agency_id
  LEFT JOIN fuel ON fuel.vehicle_id = v.id
  LEFT JOIN repair ON repair.vehicle_id = v.id
  WHERE v.retired_on IS NULL OR v.retired_on >= '2027-01-01'
)
SELECT agency,
       plate,
       fuel_cost,
       repair_cost,
       total_cost,
       RANK() OVER (PARTITION BY agency_id ORDER BY total_cost DESC) AS rank_in_agency,
       COALESCE(ROUND(100 * total_cost / NULLIF(SUM(total_cost) OVER (PARTITION BY agency_id), 0), 1), 0.0) AS share_pct
FROM costs
ORDER BY agency, rank_in_agency, plate;
