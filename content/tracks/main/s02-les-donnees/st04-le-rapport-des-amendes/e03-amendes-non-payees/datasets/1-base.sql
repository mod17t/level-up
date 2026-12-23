-- description: Trois conducteurs, dont un sans aucune amende
CREATE TABLE drivers (id INT PRIMARY KEY, last_name VARCHAR(40) NOT NULL, active TINYINT NOT NULL);
CREATE TABLE fines (id INT PRIMARY KEY, driver_id INT NOT NULL, amount DECIMAL(8,2) NOT NULL, paid_at DATETIME NULL);
INSERT INTO drivers VALUES (12, 'Morel', 1), (17, 'Benali', 1), (21, 'Garnier', 1);
INSERT INTO fines VALUES (1, 12, 135.00, NULL), (2, 12, 90.00, NULL), (3, 12, 45.00, '2026-10-02 09:00:00'), (4, 17, 35.00, NULL);
