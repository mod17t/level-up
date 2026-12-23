-- description: Des diesel de 2018 et des années identiques
-- hidden: true
CREATE TABLE vehicles (id INT PRIMARY KEY, plate VARCHAR(12) NOT NULL, fuel VARCHAR(12) NOT NULL, year INT NOT NULL);
INSERT INTO vehicles VALUES (1, 'KZ-912-PL', 'diesel', 2018), (2, 'GH-110-QS', 'diesel', 2017), (3, 'AB-777-ZZ', 'diesel', 2017),
  (4, 'MM-321-NN', 'essence', 2009), (5, 'TT-505-UV', 'diesel', 2011), (6, 'RS-246-WX', 'hybride', 2016);
