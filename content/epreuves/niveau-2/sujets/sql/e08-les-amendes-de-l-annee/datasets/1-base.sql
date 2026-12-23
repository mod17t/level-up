-- description: Un conducteur sans amende
CREATE TABLE drivers (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL);
CREATE TABLE fines (id INT PRIMARY KEY, driver_id INT NOT NULL, issued_on DATE NOT NULL, amount INT NOT NULL);
INSERT INTO drivers VALUES (1, 'Rose Dumont'), (2, 'Victor Hubert'), (3, 'Lina Moreau');
INSERT INTO fines VALUES (1, 1, '2026-02-11', 90), (2, 2, '2026-03-02', 135), (3, 1, '2026-06-30', 45);
