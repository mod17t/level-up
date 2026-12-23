-- description: Des portables et des fixes
CREATE TABLE drivers (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL, mobile VARCHAR(20) NULL, landline VARCHAR(20) NULL);
INSERT INTO drivers VALUES (1, 'Lucas Perrin', '06 11 22 33 44', '01 40 00 00 01'), (2, 'Emma Colin', NULL, '01 40 00 00 02'), (3, 'Noah Brun', '07 55 66 77 88', NULL);
