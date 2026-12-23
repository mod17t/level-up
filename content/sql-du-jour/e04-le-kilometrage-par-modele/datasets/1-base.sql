-- description: Trois modèles, dont un avec un seul véhicule
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, model VARCHAR(30) NOT NULL, status VARCHAR(12) NOT NULL, mileage INT NOT NULL);
INSERT INTO vehicles VALUES
  (1, 'FG-482-KL', 'Clio', 'active', 41200), (2, 'PQ-311-RS', 'Clio', 'active', 29990), (3, 'AA-100-AA', 'Clio', 'active', 50000),
  (4, 'HJ-905-MN', 'Kangoo', 'active', 67350), (5, 'CD-902-EF', 'Kangoo', 'active', 70001),
  (6, 'LM-640-TU', 'Master', 'active', 98000);
