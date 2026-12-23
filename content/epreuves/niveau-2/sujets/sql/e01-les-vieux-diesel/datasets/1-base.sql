-- description: Six véhicules, essence et diesel
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, fuel VARCHAR(12) NOT NULL, year INT NOT NULL);
INSERT INTO vehicles VALUES (1, 'AA-101-AA', 'diesel', 2015), (2, 'BB-202-BB', 'essence', 2012), (3, 'CC-303-CC', 'diesel', 2021),
  (4, 'DD-404-DD', 'diesel', 2013), (5, 'EE-505-EE', 'electrique', 2023), (6, 'FF-606-FF', 'diesel', 2016);
