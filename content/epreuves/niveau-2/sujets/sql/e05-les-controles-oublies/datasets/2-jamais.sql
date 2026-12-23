-- description: Des véhicules jamais contrôlés
-- hidden: true
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, last_inspection DATE NULL);
INSERT INTO vehicles VALUES (1, 'TR-131-QA', NULL), (2, 'BN-707-KL', '2026-01-20'), (3, 'CF-246-SD', '2022-08-09'), (4, 'AE-999-PO', NULL);
