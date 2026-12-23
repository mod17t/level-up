-- description: Des conducteurs sans aucun numéro
-- hidden: true
CREATE TABLE drivers (id INT PRIMARY KEY, name VARCHAR(40) NOT NULL, mobile VARCHAR(20) NULL, landline VARCHAR(20) NULL);
INSERT INTO drivers VALUES (1, 'Sarah Lopez', NULL, NULL), (2, 'Adam Fabre', NULL, '04 72 00 00 09'), (3, 'Chloé Vidal', '06 98 76 54 32', NULL), (4, 'Jules Caron', NULL, NULL);
